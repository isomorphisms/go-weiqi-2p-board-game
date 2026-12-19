/* Built from FirstStones.idric by rebuild.grease.
Idriç runtime and standard library license

Copyright (c) 2020 Edwin Brady
    School of Computer Science, University of St Andrews
All rights reserved.

This code is derived from software written by Edwin Brady
(ecb10@st-andrews.ac.uk).

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:
1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.
3. None of the names of the copyright holders may be used to endorse
   or promote products derived from this software without specific
   prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS ``AS IS'' AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL THE COPYRIGHT HOLDERS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR
BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY,
WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE
OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN
IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

*** End of disclaimer. ***
*/
;(function () {
class IdrisError extends Error { }

function __prim_js2idris_array(x){
  let acc = { h:0 };

  for (let i = x.length-1; i>=0; i--) {
      acc = { a1:x[i], a2:acc };
  }
  return acc;
}

function __prim_idris2js_array(x){
  const result = Array();
  while (x.h === undefined) {
    result.push(x.a1); x = x.a2;
  }
  return result;
}

function __lazy(thunk) {
  let res;
  return function () {
    if (thunk === undefined) return res;
    res = thunk();
    thunk = undefined;
    return res;
  };
};

function __prim_stringIteratorNew(_str) {
  return 0
}

function __prim_stringIteratorToString(_, str, it, f) {
  return f(str.slice(it))
}

function __prim_stringIteratorNext(str, it) {
  if (it >= str.length)
    return {h: 0};
  else
    return {a1: str.charAt(it), a2: it + 1};
}

function __tailRec(f,ini) {
  let obj = ini;
  while(true){
    switch(obj.h){
      case 0: return obj.a1;
      default: obj = f(obj);
    }
  }
}

const _idrisworld = Symbol('idrisworld')

const _crashExp = x=>{throw new IdrisError(x)}

const _bigIntOfString = s=> {
  try {
    const idx = s.indexOf('.')
    return idx === -1 ? BigInt(s) : BigInt(s.slice(0, idx))
  } catch (e) { return 0n }
}

const _numberOfString = s=> {
  try {
    const res = Number(s);
    return isNaN(res) ? 0 : res;
  } catch (e) { return 0 }
}

const _intOfString = s=> Math.trunc(_numberOfString(s))

const _truncToChar = x=> String.fromCodePoint(
  (x >= 0 && x <= 55295) || (x >= 57344 && x <= 1114111) ? x : 0
)

// Int8
const _truncInt8 = x => {
  const res = x & 0xff;
  return res >= 0x80 ? res - 0x100 : res;
}

const _truncBigInt8 = x => Number(BigInt.asIntN(8, x))

// Euclidian Division
const _div = (a,b) => {
  const q = Math.trunc(a / b)
  const r = a % b
  return r < 0 ? (b > 0 ? q - 1 : q + 1) : q
}

const _divBigInt = (a,b) => {
  const q = a / b
  const r = a % b
  return r < 0n ? (b > 0n ? q - 1n : q + 1n) : q
}

// Euclidian Modulo
const _mod = (a,b) => {
  const r = a % b
  return r < 0 ? (b > 0 ? r + b : r - b) : r
}

const _modBigInt = (a,b) => {
  const r = a % b
  return r < 0n ? (b > 0n ? r + b : r - b) : r
}

const _add8s = (a,b) => _truncInt8(a + b)
const _sub8s = (a,b) => _truncInt8(a - b)
const _mul8s = (a,b) => _truncInt8(a * b)
const _div8s = (a,b) => _truncInt8(_div(a,b))
const _shl8s = (a,b) => _truncInt8(a << b)
const _shr8s = (a,b) => _truncInt8(a >> b)

// Int16
const _truncInt16 = x => {
  const res = x & 0xffff;
  return res >= 0x8000 ? res - 0x10000 : res;
}

const _truncBigInt16 = x => Number(BigInt.asIntN(16, x))

const _add16s = (a,b) => _truncInt16(a + b)
const _sub16s = (a,b) => _truncInt16(a - b)
const _mul16s = (a,b) => _truncInt16(a * b)
const _div16s = (a,b) => _truncInt16(_div(a,b))
const _shl16s = (a,b) => _truncInt16(a << b)
const _shr16s = (a,b) => _truncInt16(a >> b)

//Int32
const _truncInt32 = x => x & 0xffffffff

const _truncBigInt32 = x => Number(BigInt.asIntN(32, x))

const _add32s = (a,b) => _truncInt32(a + b)
const _sub32s = (a,b) => _truncInt32(a - b)
const _div32s = (a,b) => _truncInt32(_div(a,b))

const _mul32s = (a,b) => {
  const res = a * b;
  if (res <= Number.MIN_SAFE_INTEGER || res >= Number.MAX_SAFE_INTEGER) {
    return _truncInt32((a & 0xffff) * b + (b & 0xffff) * (a & 0xffff0000))
  } else {
    return _truncInt32(res)
  }
}

//Int64
const _truncBigInt64 = x => BigInt.asIntN(64, x)

const _add64s = (a,b) => _truncBigInt64(a + b)
const _sub64s = (a,b) => _truncBigInt64(a - b)
const _mul64s = (a,b) => _truncBigInt64(a * b)
const _shl64s = (a,b) => _truncBigInt64(a << b)
const _div64s = (a,b) => _truncBigInt64(_divBigInt(a,b))
const _shr64s = (a,b) => _truncBigInt64(a >> b)

//Bits8
const _truncUInt8 = x => x & 0xff

const _truncUBigInt8 = x => Number(BigInt.asUintN(8, x))

const _add8u = (a,b) => (a + b) & 0xff
const _sub8u = (a,b) => (a - b) & 0xff
const _mul8u = (a,b) => (a * b) & 0xff
const _div8u = (a,b) => Math.trunc(a / b)
const _shl8u = (a,b) => (a << b) & 0xff
const _shr8u = (a,b) => (a >> b) & 0xff

//Bits16
const _truncUInt16 = x => x & 0xffff

const _truncUBigInt16 = x => Number(BigInt.asUintN(16, x))

const _add16u = (a,b) => (a + b) & 0xffff
const _sub16u = (a,b) => (a - b) & 0xffff
const _mul16u = (a,b) => (a * b) & 0xffff
const _div16u = (a,b) => Math.trunc(a / b)
const _shl16u = (a,b) => (a << b) & 0xffff
const _shr16u = (a,b) => (a >> b) & 0xffff

//Bits32
const _truncUBigInt32 = x => Number(BigInt.asUintN(32, x))

const _truncUInt32 = x => {
  const res = x & -1;
  return res < 0 ? res + 0x100000000 : res;
}

const _add32u = (a,b) => _truncUInt32(a + b)
const _sub32u = (a,b) => _truncUInt32(a - b)
const _mul32u = (a,b) => _truncUInt32(_mul32s(a,b))
const _div32u = (a,b) => Math.trunc(a / b)

const _shl32u = (a,b) => _truncUInt32(a << b)
const _shr32u = (a,b) => _truncUInt32(a <= 0x7fffffff ? a >> b : (b == 0 ? a : (a >> b) ^ ((-0x80000000) >> (b-1))))
const _and32u = (a,b) => _truncUInt32(a & b)
const _or32u = (a,b)  => _truncUInt32(a | b)
const _xor32u = (a,b) => _truncUInt32(a ^ b)

//Bits64
const _truncUBigInt64 = x => BigInt.asUintN(64, x)

const _add64u = (a,b) => BigInt.asUintN(64, a + b)
const _mul64u = (a,b) => BigInt.asUintN(64, a * b)
const _div64u = (a,b) => a / b
const _shl64u = (a,b) => BigInt.asUintN(64, a << b)
const _shr64u = (a,b) => BigInt.asUintN(64, a >> b)
const _sub64u = (a,b) => BigInt.asUintN(64, a - b)

//String
const _strReverse = x => x.split('').reverse().join('')

const _substr = (o,l,x) => x.slice(o, o + l)

const FirstStones_install = ((readGroup,tryMove)=>{
  const valid = (b,p) => typeof b === 'string' && b.length === 25 &&
    !/[^BW.]/.test(b) && Number.isInteger(p) && p >= 0 && p < 25;
  globalThis.Stones = Object.freeze({
    group: (b,p) => valid(b,p) ? readGroup(b)(BigInt(p)) : {stones:[],liberties:[]},
    play: (b,p,c) => valid(b,p) && (c === 'B' || c === 'W') ? tryMove(b)(BigInt(p))(c) : null
  });
});
const FirstStones_export_move = ((board,captured)=>board.length?({board,captured:__prim_idris2js_array(captured).map(Number)}):null);
const FirstStones_export_group = ((stones,liberties)=>({stones:__prim_idris2js_array(stones).map(Number),liberties:__prim_idris2js_array(liberties).map(Number)}));
const Prelude_Types_fastUnpack = ((str)=>__prim_js2idris_array(Array.from(str)));
const Prelude_Types_fastPack = ((xs)=>__prim_idris2js_array(xs).join(''));
/* {$tcOpt:1} */
function x24tcOpt_1($0) {
 switch($0.a3.h) {
  case 0: /* nil */ return {h: 0 /* {TcDone:1} */, a1: $0.a2};
  case undefined: /* cons */ return {h: 1 /* {TcContinue1:1} */, a1: $0.a1, a2: $0.a1($0.a2)($0.a3.a1), a3: $0.a3.a2};
 }
}

/* Prelude.Types.foldl */
function Prelude_Types_foldl_Foldable_List($0, $1, $2) {
 return __tailRec(x24tcOpt_1, {h: 1 /* {TcContinue1:1} */, a1: $0, a2: $1, a3: $2});
}

/* {$tcOpt:2} */
function x24tcOpt_2($0) {
 switch($0.a3.h) {
  case 0: /* nil */ return {h: 0 /* {TcDone:2} */, a1: {h: 0}};
  case undefined: /* cons */ {
   switch(Prelude_Types_elemBy(csegen_25(), $0.a2, $0.a3.a1)($0.a1)) {
    case 1: return {h: 1 /* {TcContinue2:1} */, a1: $0.a1, a2: $0.a2, a3: $0.a3.a2};
    case 0: return {h: 0 /* {TcDone:2} */, a1: {a1: $0.a3.a1, a2: Data_List_n__4934_5733_nubByx27({a1: $0.a3.a1, a2: $0.a1}, $0.a2, $0.a3.a2)}};
   }
  }
 }
}

/* Data.List.4934:5733:nubBy' */
function Data_List_n__4934_5733_nubByx27($0, $1, $2) {
 return __tailRec(x24tcOpt_2, {h: 1 /* {TcContinue2:1} */, a1: $0, a2: $1, a3: $2});
}

/* {$tcOpt:3} */
function x24tcOpt_3($0) {
 switch($0.a2.h) {
  case 0: /* nil */ return {h: 0 /* {TcDone:3} */, a1: $0.a1};
  case undefined: /* cons */ return {h: 1 /* {TcContinue3:1} */, a1: {a1: $0.a2.a1, a2: $0.a1}, a2: $0.a2.a2};
 }
}

/* Prelude.Types.List.reverseOnto : List a -> List a -> List a */
function Prelude_Types_List_reverseOnto($0, $1) {
 return __tailRec(x24tcOpt_3, {h: 1 /* {TcContinue3:1} */, a1: $0, a2: $1});
}

/* {$tcOpt:4} */
function x24tcOpt_4($0) {
 switch($0.a1) {
  case 0n: return {h: 0 /* {TcDone:4} */, a1: $0.a2};
  default: {
   const $4 = ($0.a1-1n);
   switch(Data_Nat_lte($0.a2, $0.a3)) {
    case 1: return {h: 0 /* {TcDone:4} */, a1: $0.a2};
    case 0: return {h: 1 /* {TcContinue4:1} */, a1: $4, a2: Prelude_Types_prim__integerToNat(($0.a2-($0.a3+1n))), a3: $0.a3};
   }
  }
 }
}

/* Data.Nat.mod' : Nat -> Nat -> Nat -> Nat */
function Data_Nat_modx27($0, $1, $2) {
 return __tailRec(x24tcOpt_4, {h: 1 /* {TcContinue4:1} */, a1: $0, a2: $1, a3: $2});
}

/* {$tcOpt:5} */
function x24tcOpt_5($0) {
 switch($0.a3.h) {
  case undefined: /* cons */ return {h: 1 /* {TcContinue5:1} */, a1: {a1: $0.a1, a2: $0.a2($0.a3.a1)}, a2: $0.a2, a3: $0.a3.a2};
  case 0: /* nil */ return {h: 0 /* {TcDone:5} */, a1: Prelude_Types_SnocList_x3cx3ex3e($0.a1, {h: 0})};
 }
}

/* Prelude.Types.List.mapAppend : SnocList b -> (a -> b) -> List a -> List b */
function Prelude_Types_List_mapAppend($0, $1, $2) {
 return __tailRec(x24tcOpt_5, {h: 1 /* {TcContinue5:1} */, a1: $0, a2: $1, a3: $2});
}

/* {$tcOpt:6} */
function x24tcOpt_6($0) {
 switch($0.a1) {
  case 0n: return {h: 0 /* {TcDone:6} */, a1: 1};
  default: {
   switch($0.a2) {
    case 0n: return {h: 0 /* {TcDone:6} */, a1: 0};
    default: {
     switch($0.a1) {
      case 0n: _crashExp('Nat case not covered');
      default: {
       const $7 = ($0.a1-1n);
       switch($0.a2) {
        case 0n: _crashExp('Nat case not covered');
        default: {
         const $b = ($0.a2-1n);
         return {h: 1 /* {TcContinue6:1} */, a1: $7, a2: $b};
        }
       }
      }
     }
    }
   }
  }
 }
}

/* Data.Nat.lte : Nat -> Nat -> Bool */
function Data_Nat_lte($0, $1) {
 return __tailRec(x24tcOpt_6, {h: 1 /* {TcContinue6:1} */, a1: $0, a2: $1});
}

/* {$tcOpt:7} */
function x24tcOpt_7($0) {
 switch($0.a3) {
  case 0n: return {h: 0 /* {TcDone:7} */, a1: $0.a5};
  default: {
   switch($0.a4.h) {
    case 0: /* nil */ return {h: 0 /* {TcDone:7} */, a1: $0.a5};
    default: {
     switch($0.a3) {
      case 0n: _crashExp('Nat case not covered');
      default: {
       const $7 = ($0.a3-1n);
       const $b = {a1: $0.a4.a1, a2: $0.a5};
       const $e = p => {
        switch(Prelude_Types_x3dx3d_Eq_x28Maybex20x24ax29(csegen_2(), FirstStones_occupant($0.a1, p), {a1: $0.a2})) {
         case 1: {
          switch(Prelude_Types_elem(csegen_25(), csegen_5(), p)($b)) {
           case 1: return 0;
           case 0: {
            switch(Prelude_Types_elem(csegen_25(), csegen_5(), p)($0.a4.a2)) {
             case 1: return 0;
             case 0: return 1;
            }
           }
          }
         }
         case 0: return 0;
        }
       };
       const $2b = Prelude_Types_List_filterAppend({h: 0}, $e, FirstStones_neighbors($0.a4.a1));
       return {h: 1 /* {TcContinue7:1} */, a1: $0.a1, a2: $0.a2, a3: $7, a4: Prelude_Types_List_tailRecAppend($2b, $0.a4.a2), a5: $b};
      }
     }
    }
   }
  }
 }
}

/* FirstStones.follow_chain : Board -> Color -> Nat -> List Point -> List Point -> List Point */
function FirstStones_follow_chain($0, $1, $2, $3, $4) {
 return __tailRec(x24tcOpt_7, {h: 1 /* {TcContinue7:1} */, a1: $0, a2: $1, a3: $2, a4: $3, a5: $4});
}

/* {$tcOpt:8} */
function x24tcOpt_8($0) {
 switch($0.a3.h) {
  case undefined: /* cons */ {
   switch($0.a2($0.a3.a1)) {
    case 1: return {h: 1 /* {TcContinue8:1} */, a1: {a1: $0.a1, a2: $0.a3.a1}, a2: $0.a2, a3: $0.a3.a2};
    case 0: return {h: 1 /* {TcContinue8:1} */, a1: $0.a1, a2: $0.a2, a3: $0.a3.a2};
   }
  }
  case 0: /* nil */ return {h: 0 /* {TcDone:8} */, a1: Prelude_Types_SnocList_x3cx3ex3e($0.a1, {h: 0})};
 }
}

/* Prelude.Types.List.filterAppend : SnocList a -> (a -> Bool) -> List a -> List a */
function Prelude_Types_List_filterAppend($0, $1, $2) {
 return __tailRec(x24tcOpt_8, {h: 1 /* {TcContinue8:1} */, a1: $0, a2: $1, a3: $2});
}

/* {$tcOpt:9} */
function x24tcOpt_9($0) {
 switch($0.a1) {
  case 0n: return {h: 0 /* {TcDone:9} */, a1: $0.a2};
  default: {
   const $4 = ($0.a1-1n);
   switch($0.a2.h) {
    case 0: /* nil */ return {h: 0 /* {TcDone:9} */, a1: {h: 0}};
    case undefined: /* cons */ return {h: 1 /* {TcContinue9:1} */, a1: $4, a2: $0.a2.a2};
   }
  }
 }
}

/* Data.List.drop : Nat -> List a -> List a */
function Data_List_drop($0, $1) {
 return __tailRec(x24tcOpt_9, {h: 1 /* {TcContinue9:1} */, a1: $0, a2: $1});
}

/* {$tcOpt:10} */
function x24tcOpt_10($0) {
 switch($0.a1.h) {
  case 0: /* nil */ return {h: 0 /* {TcDone:10} */, a1: $0.a2};
  case undefined: /* cons */ return {h: 1 /* {TcContinue10:1} */, a1: $0.a1.a1, a2: {a1: $0.a1.a2, a2: $0.a2}};
 }
}

/* Prelude.Types.SnocList.(<>>) : SnocList a -> List a -> List a */
function Prelude_Types_SnocList_x3cx3ex3e($0, $1) {
 return __tailRec(x24tcOpt_10, {h: 1 /* {TcContinue10:1} */, a1: $0, a2: $1});
}

/* {__mainExpression:0} */
function __mainExpression_0() {
 return PrimIO_unsafePerformIO($2 => FirstStones_main($2));
}

/* {csegen:2} */
const csegen_2 = __lazy(function () {
 return {a1: $1 => $2 => FirstStones_x3dx3d_Eq_Color($1, $2), a2: $7 => $8 => FirstStones_x2fx3d_Eq_Color($7, $8)};
});

/* {csegen:5} */
const csegen_5 = __lazy(function () {
 return {a1: $1 => $2 => (($1===$2)?1:0), a2: $6 => $7 => Prelude_Types_x2fx3d_Eq_Nat($6, $7)};
});

/* {csegen:7} */
const csegen_7 = __lazy(function () {
 return {a1: $1 => $2 => Prelude_Types_List_tailRecAppend($1, $2), a2: {h: 0}};
});

/* {csegen:25} */
const csegen_25 = __lazy(function () {
 return {a1: acc => elem => func => init => input => Prelude_Types_foldr_Foldable_List(func, init, input), a2: elem => acc => func => init => input => Prelude_Types_foldl_Foldable_List(func, init, input), a3: elem => $b => Prelude_Types_null_Foldable_List($b), a4: elem => acc => m => $f => funcM => init => input => Prelude_Types_foldlM_Foldable_List($f, funcM, init, input), a5: elem => $16 => $16, a6: a => m => $18 => f => $19 => Prelude_Types_foldMap_Foldable_List($18, f, $19)};
});

/* prim__sub_Integer : Integer -> Integer -> Integer */
function prim__sub_Integer($0, $1) {
 return ($0-$1);
}

/* FirstStones.case block in try_move */
function FirstStones_case__try_move_10269($0, $1, $2, $3) {
 switch($3.h) {
  case 0: /* nothing */ return FirstStones_export_move('', {h: 0});
  case undefined: /* just */ return FirstStones_export_move(Prelude_Types_fastPack(Prelude_Types_List_mapAppend({h: 0}, $f => FirstStones_encode($f), $3.a1.a1)), $3.a1.a2);
 }
}

/* FirstStones.case block in trapped_enemies */
function FirstStones_case__trapped_enemies_9972($0, $1, $2, $3) {
 switch($3.h) {
  case 0: /* nothing */ return {h: 0};
  case undefined: /* just */ {
   switch(FirstStones_x3dx3d_Eq_Color($3.a1, $1)) {
    case 1: return {h: 0};
    case 0: {
     const $9 = FirstStones_group_at($2, $0);
     switch(Prelude_Types_null_Foldable_List($9.a2)) {
      case 1: return $9.a1;
      case 0: return {h: 0};
     }
    }
   }
  }
 }
}

/* FirstStones.== */
function FirstStones_x3dx3d_Eq_Color($0, $1) {
 switch($0) {
  case 0: {
   switch($1) {
    case 0: return 1;
    default: return 0;
   }
  }
  case 1: {
   switch($1) {
    case 1: return 1;
    default: return 0;
   }
  }
  default: return 0;
 }
}

/* FirstStones./= */
function FirstStones_x2fx3d_Eq_Color($0, $1) {
 switch(FirstStones_x3dx3d_Eq_Color($0, $1)) {
  case 1: return 0;
  case 0: return 1;
 }
}

/* FirstStones.try_move : String -> Point -> Char -> AnyPtr */
function FirstStones_try_move($0, $1, $2) {
 return FirstStones_case__try_move_10269($2, $1, $0, Prelude_Types_x3ex3ex3d_Monad_Maybe(FirstStones_decode($2), $d => FirstStones_play(Prelude_Types_List_mapAppend({h: 0}, $13 => FirstStones_decode($13), Prelude_Types_fastUnpack($0)), $1, $d)));
}

/* FirstStones.trapped_enemies : Board -> Color -> Point -> List Point */
function FirstStones_trapped_enemies($0, $1, $2) {
 return FirstStones_case__trapped_enemies_9972($2, $1, $0, FirstStones_occupant($0, $2));
}

/* FirstStones.side : Nat */
const FirstStones_side = __lazy(function () {
 return 5n;
});

/* FirstStones.read_group : String -> Point -> AnyPtr */
function FirstStones_read_group($0, $1) {
 const $2 = FirstStones_group_at(Prelude_Types_List_mapAppend({h: 0}, $8 => FirstStones_decode($8), Prelude_Types_fastUnpack($0)), $1);
 return FirstStones_export_group($2.a1, $2.a2);
}

/* FirstStones.play : Board -> Point -> Color -> Maybe Move */
function FirstStones_play($0, $1, $2) {
 let $3;
 switch(Prelude_Types_x3ex3d_Ord_Nat($1, FirstStones_area())) {
  case 1: {
   $3 = 1;
   break;
  }
  case 0: {
   switch(Prelude_Types_x3dx3d_Eq_x28Maybex20x24ax29(csegen_2(), FirstStones_occupant($0, $1), {h: 0})) {
    case 1: {
     $3 = 0;
     break;
    }
    case 0: {
     $3 = 1;
     break;
    }
   }
   break;
  }
 }
 switch($3) {
  case 1: return {h: 0};
  case 0: {
   const $12 = FirstStones_place($0, $1, {a1: $2});
   const $18 = Data_List_nub(csegen_5(), Prelude_Types_foldMap_Foldable_List(csegen_7(), $21 => FirstStones_trapped_enemies($12, $2, $21), FirstStones_neighbors($1)));
   const $29 = Prelude_Types_foldl_Foldable_List(position => p => FirstStones_place(position, p, {h: 0}), $12, $18);
   const $35 = FirstStones_group_at($29, $1);
   const $34 = $35.a2;
   const $32 = Prelude_Types_null_Foldable_List($34);
   switch($32) {
    case 1: return {h: 0};
    case 0: return {a1: {a1: $29, a2: $18}};
   }
  }
 }
}

/* FirstStones.place : Board -> Point -> Maybe Color -> Board */
function FirstStones_place($0, $1, $2) {
 return Prelude_Types_List_tailRecAppend(Data_List_take($1, $0), {a1: $2, a2: Data_List_drop(($1+1n), $0)});
}

/* FirstStones.occupant : Board -> Point -> Maybe Color */
function FirstStones_occupant($0, $1) {
 return Prelude_Types_join_Monad_Maybe(Data_List_headx27(Data_List_drop($1, $0)));
}

/* FirstStones.neighbors : Point -> List Point */
function FirstStones_neighbors($0) {
 const $1 = Data_Nat_modNatNZ($0, FirstStones_side());
 let $7;
 switch(Prelude_Types_x3ex3d_Ord_Nat($0, FirstStones_side())) {
  case 1: {
   $7 = {a1: Prelude_Types_prim__integerToNat(($0-FirstStones_side())), a2: {h: 0}};
   break;
  }
  case 0: {
   $7 = {h: 0};
   break;
  }
 }
 let $16;
 switch(Prelude_Types_x3c_Ord_Nat(($0+FirstStones_side()), FirstStones_area())) {
  case 1: {
   $16 = {a1: ($0+FirstStones_side()), a2: {h: 0}};
   break;
  }
  case 0: {
   $16 = {h: 0};
   break;
  }
 }
 let $26;
 switch(Prelude_Types_x3e_Ord_Nat($1, 0n)) {
  case 1: {
   $26 = {a1: Prelude_Types_prim__integerToNat(($0-1n)), a2: {h: 0}};
   break;
  }
  case 0: {
   $26 = {h: 0};
   break;
  }
 }
 let $31;
 switch(Prelude_Types_x3c_Ord_Nat(($1+1n), FirstStones_side())) {
  case 1: {
   $31 = {a1: ($0+1n), a2: {h: 0}};
   break;
  }
  case 0: {
   $31 = {h: 0};
   break;
  }
 }
 const $24 = Prelude_Types_List_tailRecAppend($26, $31);
 const $14 = Prelude_Types_List_tailRecAppend($16, $24);
 return Prelude_Types_List_tailRecAppend($7, $14);
}

/* FirstStones.main : IO () */
function FirstStones_main($0) {
 return FirstStones_install($3 => $4 => FirstStones_read_group($3, $4), $9 => $a => $b => FirstStones_try_move($9, $a, $b), $0);
}

/* FirstStones.group_at : Board -> Point -> Group */
function FirstStones_group_at($0, $1) {
 const $2 = FirstStones_occupant($0, $1);
 switch($2.h) {
  case 0: /* nothing */ return {a1: {h: 0}, a2: {h: 0}};
  case undefined: /* just */ {
   const $8 = FirstStones_follow_chain($0, $2.a1, FirstStones_area(), {a1: $1, a2: {h: 0}}, {h: 0});
   const $12 = Prelude_Types_List_filterAppend({h: 0}, p => Prelude_Types_x3dx3d_Eq_x28Maybex20x24ax29(csegen_2(), FirstStones_occupant($0, p), {h: 0}), Prelude_Types_foldMap_Foldable_List(csegen_7(), $23 => FirstStones_neighbors($23), $8));
   return {a1: $8, a2: Data_List_nub(csegen_5(), $12)};
  }
 }
}

/* FirstStones.encode : Maybe Color -> Char */
function FirstStones_encode($0) {
 switch($0.h) {
  case undefined: /* just */ {
   switch($0.a1) {
    case 0: return 'B';
    case 1: return 'W';
   }
  }
  case 0: /* nothing */ return '.';
 }
}

/* FirstStones.decode : Char -> Maybe Color */
function FirstStones_decode($0) {
 switch($0) {
  case 'B': return {a1: 0};
  case 'W': return {a1: 1};
  default: return {h: 0};
 }
}

/* FirstStones.area : Nat */
const FirstStones_area = __lazy(function () {
 return (FirstStones_side()*FirstStones_side());
});

/* Prelude.Uninhabited.void : (0 _ : Void) -> a */
const Prelude_Uninhabited_void$ = __lazy(function () {
 _crashExp('No clauses in Prelude.Uninhabited.void');
});

/* Prelude.Basics.flip : (a -> b -> c) -> b -> a -> c */
function Prelude_Basics_flip($0, $1, $2) {
 return $0($2)($1);
}

/* Builtin.fst : (a, b) -> a */
function Builtin_fst($0) {
 return $0.a1;
}

/* Prelude.Types.null */
function Prelude_Types_null_Foldable_List($0) {
 switch($0.h) {
  case 0: /* nil */ return 1;
  case undefined: /* cons */ return 0;
 }
}

/* Prelude.Types.map */
function Prelude_Types_map_Functor_Maybe($0, $1) {
 switch($1.h) {
  case undefined: /* just */ return {a1: $0($1.a1)};
  case 0: /* nothing */ return {h: 0};
 }
}

/* Prelude.Types.join */
function Prelude_Types_join_Monad_Maybe($0) {
 return Prelude_Types_x3ex3ex3d_Monad_Maybe($0, $4 => $4);
}

/* Prelude.Types.foldr */
function Prelude_Types_foldr_Foldable_List($0, $1, $2) {
 switch($2.h) {
  case 0: /* nil */ return $1;
  case undefined: /* cons */ return $0($2.a1)(Prelude_Types_foldr_Foldable_List($0, $1, $2.a2));
 }
}

/* Prelude.Types.foldlM */
function Prelude_Types_foldlM_Foldable_List($0, $1, $2, $3) {
 return Prelude_Types_foldl_Foldable_List(ma => b => $0.a2(undefined)(undefined)(ma)($f => Prelude_Basics_flip($1, b, $f)), $0.a1.a2(undefined)($2), $3);
}

/* Prelude.Types.foldMap */
function Prelude_Types_foldMap_Foldable_List($0, $1, $2) {
 return Prelude_Types_foldl_Foldable_List(acc => elem => $0.a1(acc)($1(elem)), $0.a2, $2);
}

/* Prelude.Types.> */
function Prelude_Types_x3e_Ord_Nat($0, $1) {
 return Prelude_EqOrd_x3dx3d_Eq_Ordering(Prelude_EqOrd_compare_Ord_Integer($0, $1), 2);
}

/* Prelude.Types.>>= */
function Prelude_Types_x3ex3ex3d_Monad_Maybe($0, $1) {
 switch($0.h) {
  case 0: /* nothing */ return {h: 0};
  case undefined: /* just */ return $1($0.a1);
 }
}

/* Prelude.Types.>= */
function Prelude_Types_x3ex3d_Ord_Nat($0, $1) {
 return Prelude_EqOrd_x2fx3d_Eq_Ordering(Prelude_EqOrd_compare_Ord_Integer($0, $1), 0);
}

/* Prelude.Types.== */
function Prelude_Types_x3dx3d_Eq_x28Maybex20x24ax29($0, $1, $2) {
 switch($1.h) {
  case 0: /* nothing */ {
   switch($2.h) {
    case 0: /* nothing */ return 1;
    case undefined: /* just */ return 0;
   }
  }
  case undefined: /* just */ {
   switch($2.h) {
    case 0: /* nothing */ return 0;
    case undefined: /* just */ return $0.a1($1.a1)($2.a1);
   }
  }
 }
}

/* Prelude.Types.< */
function Prelude_Types_x3c_Ord_Nat($0, $1) {
 return Prelude_EqOrd_x3dx3d_Eq_Ordering(Prelude_EqOrd_compare_Ord_Integer($0, $1), 0);
}

/* Prelude.Types./= */
function Prelude_Types_x2fx3d_Eq_Nat($0, $1) {
 switch((($0===$1)?1:0)) {
  case 1: return 0;
  case 0: return 1;
 }
}

/* Prelude.Types.List.tailRecAppend : List a -> List a -> List a */
function Prelude_Types_List_tailRecAppend($0, $1) {
 return Prelude_Types_List_reverseOnto($1, Prelude_Types_List_reverse($0));
}

/* Prelude.Types.List.reverse : List a -> List a */
function Prelude_Types_List_reverse($0) {
 return Prelude_Types_List_reverseOnto({h: 0}, $0);
}

/* Prelude.Types.prim__integerToNat : Integer -> Nat */
function Prelude_Types_prim__integerToNat($0) {
 switch(((0n<=$0)?1:0)) {
  case 0: return 0n;
  default: return $0;
 }
}

/* Prelude.Types.elemBy : Foldable t => (a -> a -> Bool) -> a -> t a -> Bool */
function Prelude_Types_elemBy($0, $1, $2) {
 return $0.a6(undefined)(undefined)({a1: $c => $d => Prelude_Interfaces_Bool_Semigroup_x3cx2bx3e_Semigroup_AnyBool($c, $d), a2: 0})($1($2));
}

/* Prelude.Types.elem : Foldable t => Eq a => a -> t a -> Bool */
function Prelude_Types_elem($0, $1, $2) {
 return Prelude_Types_elemBy($0, $1.a1, $2);
}

/* Prelude.EqOrd.compare */
function Prelude_EqOrd_compare_Ord_Integer($0, $1) {
 switch(Prelude_EqOrd_x3c_Ord_Integer($0, $1)) {
  case 1: return 0;
  case 0: {
   switch(Prelude_EqOrd_x3dx3d_Eq_Integer($0, $1)) {
    case 1: return 1;
    case 0: return 2;
   }
  }
 }
}

/* Prelude.EqOrd.== */
function Prelude_EqOrd_x3dx3d_Eq_Ordering($0, $1) {
 switch($0) {
  case 0: {
   switch($1) {
    case 0: return 1;
    default: return 0;
   }
  }
  case 1: {
   switch($1) {
    case 1: return 1;
    default: return 0;
   }
  }
  case 2: {
   switch($1) {
    case 2: return 1;
    default: return 0;
   }
  }
  default: return 0;
 }
}

/* Prelude.EqOrd.== */
function Prelude_EqOrd_x3dx3d_Eq_Integer($0, $1) {
 switch((($0===$1)?1:0)) {
  case 0: return 0;
  default: return 1;
 }
}

/* Prelude.EqOrd.< */
function Prelude_EqOrd_x3c_Ord_Integer($0, $1) {
 switch((($0<$1)?1:0)) {
  case 0: return 0;
  default: return 1;
 }
}

/* Prelude.EqOrd./= */
function Prelude_EqOrd_x2fx3d_Eq_Ordering($0, $1) {
 switch(Prelude_EqOrd_x3dx3d_Eq_Ordering($0, $1)) {
  case 1: return 0;
  case 0: return 1;
 }
}

/* Prelude.EqOrd.compareInteger : Integer -> Integer -> Ordering */
function Prelude_EqOrd_compareInteger($0, $1) {
 return Prelude_EqOrd_compare_Ord_Integer($0, $1);
}

/* Prelude.Interfaces.Bool.Semigroup.<+> */
function Prelude_Interfaces_Bool_Semigroup_x3cx2bx3e_Semigroup_AnyBool($0, $1) {
 switch($0) {
  case 1: return 1;
  case 0: return $1;
 }
}

/* PrimIO.unsafePerformIO : IO a -> a */
function PrimIO_unsafePerformIO($0) {
 return PrimIO_unsafeCreateWorld(w => $0(w));
}

/* PrimIO.unsafeCreateWorld : (1 _ : ((1 _ : %World) -> a)) -> a */
function PrimIO_unsafeCreateWorld($0) {
 return $0(_idrisworld);
}

/* Data.Nat.modNatNZ : Nat -> (y : Nat) -> (0 _ : NonZero y) -> Nat */
function Data_Nat_modNatNZ($0, $1) {
 switch($1) {
  case 0n: return Prelude_Uninhabited_void$();
  default: {
   const $4 = ($1-1n);
   return Data_Nat_modx27($0, $0, $4);
  }
 }
}

/* Data.List.uncons' : List a -> Maybe (a, List a) */
function Data_List_unconsx27($0) {
 switch($0.h) {
  case 0: /* nil */ return {h: 0};
  case undefined: /* cons */ return {a1: {a1: $0.a1, a2: $0.a2}};
 }
}

/* Data.List.take : Nat -> List a -> List a */
function Data_List_take($0, $1) {
 switch($0) {
  case 0n: return {h: 0};
  default: {
   const $3 = ($0-1n);
   switch($1.h) {
    case undefined: /* cons */ return {a1: $1.a1, a2: Data_List_take($3, $1.a2)};
    default: return {h: 0};
   }
  }
 }
}

/* Data.List.nubBy : (a -> a -> Bool) -> List a -> List a */
function Data_List_nubBy($0, $1) {
 return Data_List_n__4934_5733_nubByx27({h: 0}, $0, $1);
}

/* Data.List.nub : Eq a => List a -> List a */
function Data_List_nub($0, $1) {
 return Data_List_nubBy($0.a1, $1);
}

/* Data.List.head' : List a -> Maybe a */
function Data_List_headx27($0) {
 return Prelude_Types_map_Functor_Maybe($3 => Builtin_fst($3), Data_List_unconsx27($0));
}


try{__mainExpression_0()}catch(e){if(e instanceof IdrisError){console.log('ERROR: ' + e.message)}else{throw e} }

})();

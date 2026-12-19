'use strict'
;(() => {
  const element = id => document.getElementById(id)
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
  const point_numbers = field => field ? field.split(',').map(Number) : []
  const course = element('course').textContent.trim().split('\n').map(line => {
    const [title,goal,focus,black,white,hints,ask,notice] = line.split('\t')
    return {title,goal,focus:Number(focus),black:point_numbers(black),
            white:point_numbers(white),guided:hints==='stars',ask,notice}
  })
  const chapters = [...new Set(course.map(step => step.title))]
  const points = Array.from({length:25}, (_,i) => i)
  const buttons = points.map(i => {
    const button = document.createElement('button')
    button.className = 'point'
    element('points').appendChild(button)
    return button
  })
  const color_name = {B:'Black',W:'White'}
  const other = {B:'W',W:'B'}
  const empty = '.'.repeat(25)
  const board_view = element('board')
  const bubble = element('bubble')
  const popup = element('lessons')
  const voice = window.PebbleVoice
  const read = (key, fallback='') => {
    try { return localStorage.getItem('pip.1.'+key) || fallback } catch (_) { return fallback }
  }
  function remember(key,value) {
    try { localStorage.setItem('pip.1.'+key,value) } catch (_) { /* in-memory play still works */ }
  }
  const completed = new Set(read('finished').split(',').filter(s => /^\d+$/.test(s)).map(Number).filter(i => i < course.length))
  let narration = read('voice') !== 'off'
  let index, exercise, board, start, player, goals, marks, guides, solved, misses
  let previous, notice_timer
  const together = () => !exercise
  const finding = () => exercise && exercise.goal === 'find'
  const row = i => Math.floor(i / 5)
  const column = i => i % 5
  function distance(a,b) {
    return Math.abs(row(a)-row(b)) + Math.abs(column(a)-column(b))
  }
  function diagonal(a,b) {
    return Math.abs(row(a)-row(b)) === 1 && Math.abs(column(a)-column(b)) === 1
  }
  function position(step) {
    return points.map(i => step.black.includes(i) ? 'B' : step.white.includes(i) ? 'W' : '.').join('')
  }

  // All acceptable choices are derived before any stars are drawn.
  function solutions(step,diagram) {
    const {goal,focus,black} = step
    if (goal==='find') return Stones.group(diagram,focus).liberties
    return points.filter(i => {
      if (diagram[i] !== '.') return false
      if (goal==='star' && focus!==i) return false
      if (goal==='corner' && ![0,4,20,24].includes(i)) return false
      if (goal==='beside' && distance(i,focus)!==1) return false
      const move = Stones.play(diagram,i,'B')
      if (!move) return false
      switch (goal) {
        case 'capture': case 'finish': return move.captured.includes(focus)
        case 'bridge': return black.every(p => Stones.group(move.board,i).stones.includes(p))
        case 'rescue': {
          const saved = Stones.group(move.board,focus)
          return saved.stones.includes(i) && saved.liberties.length > 1
        }
        case 'close': return Stones.group(move.board,focus).liberties.length===1 && !move.captured.length
        default: return true
      }
    })
  }

  function begin(number,carry='') {
    index = number
    exercise = course[index]
    start = position(exercise)
    if (exercise.goal==='finish') {
      const candidates = [3,7].map(p => Stones.play(position(course[index-1]),p,'B').board)
      if (candidates.includes(carry)) start = carry
      remember('pair',start)
    }
    remember('step',index)
    goals = solutions(exercise,start)
    previous = null
    retry()
  }
  function retry() {
    element('effects').textContent = ''
    board = start
    player = 'B'
    solved = false
    marks = []
    guides = exercise && exercise.guided ? goals.slice() : []
    misses = 0
    draw()
    coach(together() ? 'Take turns on one phone. Black goes first. Catch a stone to win!' : exercise.ask)
  }
  function new_game() {
    exercise = null
    start = empty
    goals = []
    previous = null
    retry()
  }
  function finish(i,move) {
    solved = true
    guides = []
    if (move) board = move.board
    completed.add(index)
    remember('finished',[...completed].join(','))
    if (exercise.goal==='close') remember('pair',board)
    remember('step', Math.min(course.length-1,index+1))
    draw(i,move)
    sparkle(i)
    coach(exercise.notice)
  }
  function go_on() {
    if (together()) new_game()
    else if (index === course.length-1) show_map()
    else begin(index+1,board)
  }

  // A hit in a square, a hit on a stone and a legal play elsewhere teach different things.
  function choose(i) {
    if (solved) return
    element('effects').textContent = ''
    if (board[i]!=='.') return guide_again(on_stone(i))
    if (together()) return take_turn(i)
    if (marks.includes(i)) return guide_again('You counted that one already. Look for another empty spot.')
    if (!goals.includes(i)) return guide_again(other_point(i))
    if (finding()) {
      marks.push(i)
      guides = guides.filter(p => p!==i)
      if (marks.length===goals.length) return finish(i,null)
      draw()
      const left = goals.length-marks.length
      coach(left===1 ? 'One more to find!' : marks.length===1 ? 'That’s one! Can you find another?' : 'Two so far. Keep looking!')
      return
    }
    finish(i,Stones.play(board,i,'B'))
  }
  function on_stone(i) {
    if (finding()) return 'That’s a stone. Look for an empty spot next to it.'
    if (together()) return 'That spot is taken. '+color_name[player]+', pick an empty spot.'
    if (board[i]==='W') return ['capture','finish','close'].includes(exercise.goal)
      ? 'You found White. To catch it, play beside it on an empty spot.'
      : 'White is already there. Pick an empty spot instead.'
    if (exercise.goal==='bridge') return 'No need to move that stone. Fill a gap between the two.'
    if (exercise.goal==='rescue') return 'That stone stays put. Give it a neighbor so it can breathe.'
    return 'That one stays put. Choose an empty crossing for your next stone.'
  }
  function other_point(i) {
    const {goal,focus,black} = exercise
    if (goal==='star') return 'You could play there. This time, try the gold star.'
    if (goal==='corner') return 'That’s a crossing! Try a corner, where two lines end.'
    if (goal==='bridge') {
      return black.some(p => distance(i,p)===1)
        ? 'That touches one. Find a spot that touches both.'
        : 'Can you reach both stones with one little line each?'
    }
    const group = Stones.group(board,focus)
    if (['capture','finish','rescue'].includes(goal) && !guides.length && !misses) {
      const trial = Stones.play(board,i,'B')
      if (trial) {
        const air = Stones.group(trial.board,focus).liberties
        show_hypothetical_move(i,air)
        if (goal==='rescue') return 'That stone is too far away. The ring shows your way out.'
        return group.stones.some(p => diagonal(p,i))
          ? 'That’s diagonal. White can still breathe at the ring.'
          : 'See the ring? White would still have room to breathe.'
      }
    }
    if (group.stones.some(p => diagonal(p,i))) return 'That’s diagonal. Try one step up, down, left or right.'
    if (group.stones.some(p => row(i)===row(p) || column(i)===column(p))) {
      return 'That’s on the same line. Stop at the very next crossing.'
    }
    if (goal==='beside') return 'Follow just one short line from the black stone.'
    if (goal==='rescue') return 'Your stone still has just one way out. Play right beside it.'
    if (goal==='find') return 'Start on the stone. Follow one short line to an empty spot.'
    return 'White still has room to breathe. Look right beside White.'
  }
  function guide_again(text) {
    if (!together() && ++misses>=2 && !guides.length) reveal()
    coach(text)
  }
  function reveal() {
    element('effects').textContent = ''
    const choices = goals.filter(i => !marks.includes(i))
    guides = choices.length > 4 ? choices.slice(0,1) : choices
    draw()
  }
  function help() {
    if (together()) {
      if (previous!==null) {
        board = previous
        player = other[player]
        previous = null
        draw()
        coach('Let’s take that move back. '+color_name[player]+' to play.')
      }
      return
    }
    if (guides.length) {
      coach(exercise.ask,true)
      return
    }
    reveal()
    const hint = finding() ? 'Tap each star to count the empty spots.' :
      guides.length>1 ? 'Any one of these stars will work.' :
      exercise.goal==='any' ? 'Here’s one choice. Other empty crossings work too.' :
      'Try placing your stone on the star.'
    coach(hint)
  }
  function take_turn(i) {
    const move = Stones.play(board,i,player)
    if (!move) return coach('Your stone would have no air there. Pick another spot.')
    previous = board
    board = move.board
    if (move.captured.length) {
      solved = true
      draw(i,move)
      sparkle(i)
      coach(color_name[player]+' caught '+ (move.captured.length===1 ? 'a stone' : move.captured.length+' stones') +' and wins!')
      return
    }
    player = other[player]
    const can_play = points.some(p => board[p]==='.' && Stones.play(board,p,player))
    if (!can_play) {
      solved = true
      draw(i,move)
      return coach(color_name[player]+' has no move left. It’s a tie!')
    }
    draw(i,move)
    coach(color_name[player]+' to play.')
  }

  function draw(placed=-1,move=null) {
    element('coach').classList.toggle('win',solved)
    document.querySelector('h1').textContent = together() ? 'First capture' : exercise.title
    draw_meter()
    const breathing = solved && !together() && ['rescue','close'].includes(exercise.goal)
      ? Stones.group(board,exercise.focus).liberties : []
    buttons.forEach((cell,i) => {
      const stone = board[i]
      const name = color_name[stone] || 'Empty'
      const hint = guides.includes(i)
      const mark = marks.includes(i)
      cell.setAttribute('aria-label',name+', row '+(row(i)+1)+', column '+(column(i)+1)+
        (hint ? ', star' : mark ? ', counted' : breathing.includes(i) ? ', breathing spot' : ''))
      cell.disabled = solved
      if (stone!=='.') cell.innerHTML = '<span class="stone '+stone+(placed===i?' new':'')+'"></span>'
      else if (move && move.captured.includes(i)) {
        const ghost = document.createElement('span')
        ghost.className = 'stone '+other[player]+' vanish'
        cell.textContent = ''; cell.appendChild(ghost)
        setTimeout(() => ghost.remove(),980)
      } else if (hint) cell.innerHTML = '<span class="guide">'+icon('star')+'</span>'
      else if (mark) cell.innerHTML = '<span class="mark">'+icon('tick')+'</span>'
      else if (breathing.includes(i)) cell.innerHTML = '<span class="air"></span>'
      else cell.textContent = ''
    })
    draw_actions()
  }
  function draw_meter() {
    const meter = element('meter')
    if (together()) {
      meter.removeAttribute('aria-label')
      meter.textContent = 'Two players'
      return
    }
    const steps = course.map((v,i)=>v.title===exercise.title ? i : -1).filter(i=>i>=0)
    meter.setAttribute('aria-label','Step '+(steps.indexOf(index)+1)+' of '+steps.length)
    meter.innerHTML = steps.map(i => '<span class="'+(i===index && !solved ? 'now' : completed.has(i) ? 'done' : '')+'"></span>').join('')
  }
  function draw_actions() {
    const help_button = element('help')
    const replay = element('again')
    const next = element('next')
    const task = element('task')
    task.hidden = solved
    help_button.hidden = solved || (together() && previous===null)
    next.hidden = !solved
    replay.hidden = solved && together()
    replay.setAttribute('aria-label',together() ? 'Start a new game' : 'Try this step again')
    if (solved) {
      const label = together() ? 'Play again' : index===course.length-1 ? 'Finish' :
        course[index+1].title!==exercise.title ? 'Next lesson' : 'Next'
      next.innerHTML = label+icon('arrow')
    } else {
      task.innerHTML = finding() ? icon('lens')+'Found '+marks.length :
        '<span class="mini '+player+'"></span>'+(together() ? color_name[player]+' to play' : 'Your turn')
      help_button.innerHTML = together() ? 'Undo' : guides.length ? icon('on')+'Repeat' : icon('star')+'Hint'
    }
  }

  function coach(text,explicit=false) {
    bubble.textContent = text
    bubble.setAttribute('aria-label', text+' Tap to hear again.')
    if (narration || explicit) speak(text,explicit)
  }
  function speak(text,explicit=false) {
    if (voice && voice.status()!=='missing') return voice.say(text)
    if (!voice && window.speechSynthesis) {
      const local = window.speechSynthesis.getVoices().find(v => v.localService && /^en\b/i.test(v.lang))
      if (local) {
        const line = new SpeechSynthesisUtterance(text)
        line.voice = local
        line.rate = .9
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(line)
        return
      }
    }
    if (explicit) {
      const note = element('audio_note')
      note.textContent = 'No offline English voice here. You can still play along with the words.'
      note.hidden = false
      clearTimeout(notice_timer)
      notice_timer = setTimeout(() => note.hidden=true,3000)
    }
  }
  function quiet() {
    if (voice) voice.stop()
    else if (window.speechSynthesis) window.speechSynthesis.cancel()
  }
  function show_speaker() {
    const button = element('voice')
    button.innerHTML = icon(narration ? 'on' : 'off')
    button.setAttribute('aria-label',narration ? 'Mute voice' : 'Turn on voice')
    button.setAttribute('aria-pressed',String(narration))
  }

  function show_map() {
    quiet()
    element('total').textContent = completed.size===course.length ? 'You finished every step! Pick a favorite to try again.' :
      'Learn Go with Pip · '+completed.size+' of '+course.length+' steps'
    const links = element('chapters')
    links.textContent = ''
    chapters.forEach((title,n) => {
      const first = course.findIndex(s=>s.title===title)
      const steps = course.map((s,i)=>s.title===title ? i : -1).filter(i=>i>=0)
      const count = steps.filter(i=>completed.has(i)).length
      const full = count===steps.length
      const button = document.createElement('button')
      button.className = 'chapter'+(!together() && exercise.title===title ? ' current' : '')
      button.innerHTML = '<b class="'+(full?'complete':'')+'">'+(full?icon('tick'):n+1)+'</b>'+title+'<small>'+count+' / '+steps.length+'</small>'
      button.onclick = () => {
        popup.close()
        const target = full ? first : steps.find(i=>!completed.has(i))
        begin(target,read('pair'))
      }
      links.appendChild(button)
    })
    element('together').innerHTML = (together() && !solved ? 'Back to the game' : 'Play with a friend')+icon('arrow')
    popup.showModal()
  }
  function flash(x,y) {
    const ring = document.createElement('div')
    ring.className = 'flash'
    ring.style.left = x+'%'
    ring.style.top = y+'%'
    element('effects').appendChild(ring)
    setTimeout(()=>ring.remove(),960)
  }
  function show_hypothetical_move(i,breathing) {
    // Preview only. Leave the actual board and next turn untouched.
    for (const p of [i,...breathing]) {
      const spot = document.createElement('div')
      spot.className = p===i ? 'try_move B' : 'still_open'
      spot.style.left = (10.8+19.6*column(p))+'%'
      spot.style.top = (10.8+19.6*row(p))+'%'
      element('effects').appendChild(spot)
      if (p===i) setTimeout(()=>spot.remove(),1750)
    }
  }
  function sparkle(i) {
    for (let n=0;n<7;n++) {
      const angle = 2*Math.PI*n/7
      const spark = document.createElement('div')
      spark.className = 'burst'
      spark.innerHTML = icon('twinkle')
      spark.style.left = (10.8+19.6*column(i))+'%'
      spark.style.top = (10.8+19.6*row(i))+'%'
      spark.style.setProperty('--dx',(Math.cos(angle)*195-50)+'%')
      spark.style.setProperty('--dy',(Math.sin(angle)*195-50)+'%')
      element('effects').appendChild(spark)
      setTimeout(()=>spark.remove(),880)
    }
  }
  function tap(event) {
    if (solved) return
    const selected = event.target.closest('.point')
    if (!event.detail && selected) return choose(buttons.indexOf(selected))
    const rect = board_view.getBoundingClientRect()
    const x = (event.clientX-rect.left)*100/rect.width
    const y = (event.clientY-rect.top)*100/rect.height
    const across = (x-10.8)/19.6
    const down = (y-10.8)/19.6
    const a = Math.round(across), d = Math.round(down)
    const dx = Math.abs(across-a), dy = Math.abs(down-d)
    if (Math.hypot(dx,dy)>.455 || a<0 || a>4 || d<0 || d>4) {
      element('effects').textContent = ''
      flash(x,y)
      return guide_again(dx>.27 && dy>.27 ? 'You found a square. Try a corner of it, where the lines meet.' :
        'Follow that line to where it meets another line.')
    }
    choose(5*d+a)
  }

  board_view.addEventListener('click',tap)
  element('voice').onclick = () => {
    narration = !narration
    remember('voice',narration?'on':'off')
    show_speaker()
    if (narration) speak(bubble.textContent,true)
    else quiet()
  }
  bubble.onclick = () => speak(bubble.textContent,true)
  element('open').onclick = show_map
  element('dismiss').onclick = () => popup.close()
  element('together').onclick = () => {
    popup.close()
    if (!together() || solved) new_game()
  }
  element('help').onclick = help
  element('next').onclick = go_on
  element('again').onclick = () => {
    if (together() && board!==empty) element('restart').showModal()
    else retry()
  }
  element('keep').onclick = () => element('restart').close()
  element('clear').onclick = () => { element('restart').close(); new_game() }
  document.addEventListener('visibilitychange',()=>{if (document.hidden) quiet()})
  show_speaker()
  const resumed = Number(read('step'))
  begin(Number.isInteger(resumed) && course[resumed] ? resumed : 0,read('pair'))
})()

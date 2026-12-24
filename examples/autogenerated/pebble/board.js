'use strict'
;(() => {
  const element = id => document.getElementById(id)
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
  const {parse_course, position, solutions, pair_boards, points, row, column, distance} = Lessons
  const course = parse_course(element('course').textContent.trim())
  const chapters = [...new Set(course.map(step => step.title))]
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
  let pair = read('pair')
  let paused_game = null
  // An initial map has no board yet. Only a two-player game sets exercise to null.
  const together = () => exercise === null
  const finding = () => exercise && exercise.goal === 'find'
  function diagonal(a,b) {
    return Math.abs(row(a)-row(b)) === 1 && Math.abs(column(a)-column(b)) === 1
  }

  function begin(number) {
    if (together() && !solved) paused_game = {board,player,previous}
    index = number
    exercise = course[index]
    start = position(exercise)
    if (exercise.goal==='finish' && pair_boards(course[index-1]).includes(pair)) start = pair
    remember('step',index)
    goals = solutions(exercise,start)
    retry()
  }
  function retry(match=null) {
    element('effects').textContent = ''
    board = match ? match.board : start
    player = match ? match.player : 'B'
    previous = match ? match.previous : null
    solved = false
    marks = []
    guides = exercise && exercise.guided ? goals.slice() : []
    misses = 0
    draw()
    if (!together()) coach(exercise.ask)
    else if (board!==empty) coach(color_name[player]+' to play.')
    else coach('Take turns on one phone. Black goes first. Catch a stone to win!')
  }
  function play_together(match=null) {
    exercise = null
    start = empty
    goals = []
    paused_game = null
    retry(match)
  }
  function finish(i,move) {
    solved = true
    guides = []
    if (move) board = move.board
    completed.add(index)
    remember('finished',[...completed].join(','))
    if (exercise.goal==='close') {
      pair = board
      remember('pair',pair)
    }
    remember('step',index===course.length-1 ? 'map' : index+1)
    draw(i,move)
    sparkle(i)
    coach(exercise.notice)
  }
  function go_on() {
    if (together()) play_together()
    else if (index === course.length-1) show_map()
    else begin(index+1)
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
    if (finding()) {
      const focus = exercise.focus
      const target = color_name[board[focus]]
      if (Stones.group(board,focus).stones.includes(i))
        return 'You found '+target+'! Look for an empty spot beside '+target+'.'
      return color_name[board[i]]+' took that spot. Look beside '+target+'.'
    }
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
    document.querySelector('main').hidden = false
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
    meter.innerHTML = steps.map(i => '<span class="'+(completed.has(i) ? 'done' : i===index ? 'now' : '')+'"></span>').join('')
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
    else quiet()
  }
  function clear_audio_note() {
    clearTimeout(notice_timer)
    element('audio_note').hidden = true
  }
  function voice_unavailable() {
    if (document.hidden) return
    const note = element('audio_note')
    note.textContent = 'I can’t read this aloud right now. You can still play along with the words.'
    note.hidden = false
    notice_timer = setTimeout(() => note.hidden=true,3000)
  }
  function voice_status() {
    try { return voice.status() } catch (_) { return 'missing' }
  }
  // Android queues one line during its eight-second startup. Allow two seconds
  // of slack, then report a stuck service. Synthesis can fail even after 'ready'.
  function check_voice(elapsed=0) {
    const interval = 500
    notice_timer = setTimeout(() => {
      if (document.hidden) return
      const waited = elapsed + interval
      const status = voice_status()
      if (status==='missing' || (status==='waiting' && waited>=10000)) return voice_unavailable()
      if (waited<30000) check_voice(waited)
    },interval)
  }
  function speak(text,explicit=false) {
    clear_audio_note()
    if (voice) {
      try {
        if (voice_status()!=='missing' && voice.say(text)!==false) {
          if (explicit) check_voice()
          return
        }
      } catch (_) { /* A disconnected speech service can reject the request. */ }
    } else if (window.speechSynthesis) {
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
    if (explicit) voice_unavailable()
  }
  function quiet() {
    clear_audio_note()
    if (voice) {
      try { voice.stop() } catch (_) { /* The service is already gone. */ }
    } else if (window.speechSynthesis) window.speechSynthesis.cancel()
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
    const initial = exercise===undefined
    element('dismiss').hidden = initial
    const after_finish = solved && !together() && index===course.length-1
    const current = initial || after_finish ? course.find((_,i)=>!completed.has(i)) : exercise
    const links = element('chapters')
    links.textContent = ''
    chapters.forEach((title,n) => {
      const first = course.findIndex(s=>s.title===title)
      const steps = course.map((s,i)=>s.title===title ? i : -1).filter(i=>i>=0)
      const count = steps.filter(i=>completed.has(i)).length
      const full = count===steps.length
      const button = document.createElement('button')
      button.className = 'chapter'+(current && current.title===title ? ' current' : '')
      button.innerHTML = '<b class="'+(full?'complete':'')+'">'+(full?icon('tick'):n+1)+'</b>'+title+'<small>'+count+' / '+steps.length+'</small>'
      button.onclick = () => {
        popup.close()
        const target = full ? first : steps.find(i=>!completed.has(i))
        begin(target)
      }
      links.appendChild(button)
    })
    element('together').innerHTML = (paused_game || (together() && !solved) ? 'Back to the game' : 'Play with a friend')+icon('arrow')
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
  popup.oncancel = event => { if (exercise===undefined) event.preventDefault() }
  element('together').onclick = () => {
    popup.close()
    if (!together() || solved) play_together(paused_game)
  }
  element('help').onclick = help
  element('next').onclick = go_on
  element('again').onclick = () => {
    if (together() && board!==empty) element('restart').showModal()
    else retry()
  }
  element('keep').onclick = () => element('restart').close()
  element('clear').onclick = () => { element('restart').close(); play_together() }
  document.addEventListener('visibilitychange',()=>{if (document.hidden) quiet()})
  window.addEventListener('pagehide',quiet)
  show_speaker()
  const saved = read('step')
  const resumed = Number(saved)
  // Version 0.1.0 saved the last index even after Finish. Honor its completion record.
  const last = course.length-1
  if (completed.size===course.length || saved==='map' || (resumed===last && completed.has(last))) {
    document.querySelector('main').hidden = true
    show_map()
  } else {
    begin(Number.isInteger(resumed) && course[resumed] ? resumed : 0)
  }
})()

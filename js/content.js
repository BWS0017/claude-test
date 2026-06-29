/* =============================================================
   F1 PRECISION LEADERSHIP™ — Content Configuration
   Circuit 3: Monte Carlo — Managing Personal Productivity

   REUSABLE FRAMEWORK: Replace this file to create new modules.
   The interaction engine, navigation and SCORM layer are generic.
   ============================================================= */

window.CONTENT = {

  module: {
    id: 'f1pl-c3-monte-carlo',
    title: 'F1 Precision Leadership™',
    circuit: 'Circuit 3: Monte Carlo',
    topic: 'Managing Personal Productivity',
    version: '1.0.0',
    duration: '20–30 minutes',
    totalPoints: 1000,
    audience: 'Emerging Leaders & First-Time Managers'
  },

  welcome: {
    raceDirectorMessage: `Welcome to Circuit 3 of the F1 Precision Leadership™ programme. Today's track is Monaco — the most unforgiving circuit on the calendar. There is no room for error here, and no room for wasted time. Before we push this car to its limits, we need to understand where your performance data stands right now. Every champion starts with honest diagnostics. Let's begin yours.`,
    objectives: [
      { icon: '🔍', text: 'Identify where your time is currently being lost each day' },
      { icon: '⚡', text: 'Distinguish between urgent and important work with precision' },
      { icon: '🎯', text: 'Prioritise your workload using proven racing-strategy frameworks' },
      { icon: '📅', text: 'Design a weekly plan built for maximum performance output' },
      { icon: '🛡', text: 'Reduce distractions and protect your peak focus time' },
      { icon: '🤝', text: 'Delegate tasks appropriately to develop your team and free capacity' },
      { icon: '💡', text: 'Apply seven simple productivity habits starting today' },
      { icon: '🏁', text: 'Commit to one concrete improvement you will implement this week' }
    ]
  },

  lap1: {
    title: 'Pre-Race Inspection',
    subtitle: 'Every champion knows their current performance data. Be honest — this data is for your eyes only.',
    assessmentQuestions: [
      {
        id: 'time_awareness',
        label: 'Time Awareness',
        statement: 'I know exactly where my time goes each working day',
        description: 'You can account for how your hours are spent without guessing',
        lowLabel: 'No idea',
        highLabel: 'Total clarity'
      },
      {
        id: 'priority_first',
        label: 'Priority Focus',
        statement: 'I complete my most important tasks before interruptions hit',
        description: 'You protect your best hours for your highest-value work',
        lowLabel: 'Rarely',
        highLabel: 'Consistently'
      },
      {
        id: 'urgent_important',
        label: 'Urgency Filtering',
        statement: 'I effectively separate urgent tasks from truly important ones',
        description: 'You use a clear framework to avoid reactive firefighting',
        lowLabel: 'Everything feels urgent',
        highLabel: 'Very clear distinction'
      },
      {
        id: 'workload_control',
        label: 'Workload Control',
        statement: 'I rarely feel overwhelmed or out of control with my workload',
        description: 'You manage volume and pressure without dropping the ball',
        lowLabel: 'Often overwhelmed',
        highLabel: 'Always in control'
      },
      {
        id: 'delegation',
        label: 'Delegation',
        statement: 'I delegate tasks to team members when appropriate',
        description: 'You develop others and protect your capacity through smart delegation',
        lowLabel: 'I do most things myself',
        highLabel: 'Delegating effectively'
      },
      {
        id: 'distraction',
        label: 'Distraction Control',
        statement: 'I minimise digital distractions during focused work blocks',
        description: 'You control your environment and protect deep-work time',
        lowLabel: 'Constantly interrupted',
        highLabel: 'Rarely distracted'
      },
      {
        id: 'weekly_planning',
        label: 'Weekly Planning',
        statement: 'I plan my week in advance with clear priorities and goals',
        description: 'You invest time planning before executing each week',
        lowLabel: 'React day to day',
        highLabel: 'Always plan ahead'
      },
      {
        id: 'energy_management',
        label: 'Energy Management',
        statement: 'I maintain consistent energy and focus throughout the day',
        description: 'You manage your physical and mental energy strategically',
        lowLabel: 'Energy crashes often',
        highLabel: 'Consistent energy'
      }
    ],
    reflectionQuestions: [
      'Which area surprised you most? What has been silently costing you the most time?',
      'If you could improve just one area by 20%, what impact would that have on your team?',
      'What does your ideal productive working day look like — and how far is it from your reality today?'
    ],
    ratings: [
      { min: 0, max: 40, label: 'SAFETY CAR', color: '#FF3B3B', message: 'Significant development opportunity. This circuit will challenge you — but challenge builds champions.' },
      { min: 41, max: 55, label: 'BACK OF GRID', color: '#FFB800', message: 'Building your foundation. There are clear gains to be made with the right race strategy.' },
      { min: 56, max: 70, label: 'MIDFIELD', color: '#9EAFC2', message: 'Solid baseline. You have the potential to move up the grid significantly today.' },
      { min: 71, max: 85, label: 'FRONT ROW', color: '#00C853', message: 'Strong performer. Today is about honing the fine margins that separate good from great.' },
      { min: 86, max: 100, label: 'POLE POSITION', color: '#FF6B00', message: 'Outstanding diagnostics. Your challenge is sustainability and helping your team reach your level.' }
    ]
  },

  lap2: {
    title: 'The Circuit Walk',
    subtitle: 'Walk the track before race day. Visit all four pit stops to master the fundamentals.',
    pitStops: [
      {
        id: 'stop1',
        label: 'PIT STOP 1',
        title: 'The Priority Matrix',
        icon: '🎯',
        sector: 'Sector 1 — Saint Dévote',
        description: 'The Eisenhower Matrix: the tool that separates reactive managers from strategic leaders.',
        trackX: 180, trackY: 120,
        content: {
          intro: `Most managers confuse activity with productivity. The Eisenhower Matrix — used by US President Eisenhower, military commanders and Fortune 500 leaders — gives you a simple, powerful filter for every task you face.`,
          sections: [
            {
              heading: 'The Four Quadrants',
              type: 'quadrant-info',
              items: [
                { quadrant: 'Q1', label: 'DO FIRST', color: '#FF3B3B', subtitle: 'Urgent + Important', examples: ['Customer escalation', 'Team crisis', 'Missed deadline', 'Performance issue'], insight: 'These are your emergencies. Manage them fast, then ask: how do I prevent the next one?' },
                { quadrant: 'Q2', label: 'SCHEDULE', color: '#00C853', subtitle: 'Important, Not Urgent', examples: ['Strategic planning', 'Team development', 'Skill building', 'Process improvement'], insight: 'This is where great leaders live. Schedule Q2 time or it will never happen.' },
                { quadrant: 'Q3', label: 'DELEGATE', color: '#FFB800', subtitle: 'Urgent, Not Important', examples: ['Colleague requests', 'Non-critical meetings', 'Some emails', 'Routine reports'], insight: 'These feel urgent but don\'t need YOU. Delegate, automate or set boundaries.' },
                { quadrant: 'Q4', label: 'ELIMINATE', color: '#9EAFC2', subtitle: 'Not Urgent + Not Important', examples: ['Excessive email checking', 'Social scrolling', 'Unnecessary reports', 'Low-value browsing'], insight: 'These are time thieves. Eliminate them ruthlessly.' }
              ]
            },
            {
              heading: 'The Leader\'s Trap',
              type: 'insight-card',
              body: `Research shows most managers spend 60% of their time in Q1 and Q3 — reacting, firefighting, and responding to others' priorities. High-performing leaders protect Q2 time. They plan. They develop. They improve systems. The result? Fewer Q1 crises — because they never happened.`,
              callout: '⚡ The goal is to spend more time in Q2 so you have less Q1 to deal with.'
            }
          ]
        }
      },
      {
        id: 'stop2',
        label: 'PIT STOP 2',
        title: 'Time Thieves',
        icon: '⏳',
        sector: 'Sector 2 — Casino Square',
        description: 'Identify the hidden drains on your most valuable resource.',
        trackX: 420, trackY: 80,
        content: {
          intro: `You have exactly 1,440 minutes today. Every minute stolen by a time thief is gone forever. The first step to protecting your time is naming what is taking it.`,
          sections: [
            {
              heading: 'The Six Biggest Time Thieves for New Managers',
              type: 'list-cards',
              items: [
                { icon: '📧', title: 'The Email Trap', body: 'Checking email reactively throughout the day. The average manager checks email 77 times per day. Each check costs you 23 minutes of refocus time.', fix: 'Schedule 2-3 email windows. Turn off notifications.' },
                { icon: '🗓', title: 'Meeting Overload', body: 'Attending every meeting you are invited to. Ask: does my attendance genuinely add value? Can I get the notes instead?', fix: 'Decline non-essential meetings. Insist on agendas. Timebox.' },
                { icon: '💬', title: 'The Open Door', body: 'Constant interruptions from the team. Every interruption costs 23 minutes of recovery. If you are interrupted 6 times, you have lost 2.3 hours of deep work.', fix: 'Set focus hours. Use status signals. Batch team questions.' },
                { icon: '📱', title: 'Digital Distraction', body: 'Notifications, social media, news — the average smartphone user touches their phone 2,617 times per day.', fix: 'Phone face-down or in a drawer during deep work. App blockers.' },
                { icon: '🔄', title: 'Perfectionism', body: 'Spending more time than a task requires or redoing others\' work. Good enough, delivered, beats perfect, delayed.', fix: 'Define "good enough" before you start. Timebox tasks.' },
                { icon: '🚫', title: 'Saying Yes to Everything', body: 'New managers often fear saying no. But every yes is a no to something more important.', fix: 'Pause before committing. Use "let me check my priorities" as a shield.' }
              ]
            },
            {
              heading: 'The 23-Minute Rule',
              type: 'stat-highlight',
              stat: '23 min',
              body: 'Research by Gloria Mark at UC Irvine found that after a single interruption, it takes an average of 23 minutes and 15 seconds to fully return to the original task. Protect your focus like you protect your car\'s tyres on race day.',
              callout: '🏎 Six interruptions = a whole morning of deep work lost.'
            }
          ]
        }
      },
      {
        id: 'stop3',
        label: 'PIT STOP 3',
        title: 'Weekly Planning',
        icon: '📅',
        sector: 'Sector 3 — Portier',
        description: 'The race engineer\'s secret weapon: the weekly strategy session.',
        trackX: 580, trackY: 280,
        content: {
          intro: `Race teams spend more time planning than racing. Your weekly planning session is your strategy meeting. Done right, it takes 30 minutes and saves 5 hours.`,
          sections: [
            {
              heading: 'The 3-Step Weekly Planning Method',
              type: 'steps',
              items: [
                { step: 1, icon: '🔍', title: 'Review', body: 'Every Friday at 4pm (or Monday at 8am): review the previous week. What got done? What didn\'t? What caused friction? This is your debrief.' },
                { step: 2, icon: '🎯', title: 'Identify Your Big Rocks', body: 'Choose your 3 most important outcomes for the week. Not tasks — outcomes. These are your race objectives. Everything else serves these.' },
                { step: 3, icon: '📅', title: 'Block Your Calendar', body: 'Schedule Big Rocks as calendar blocks first. Then schedule team time, meetings and admin. Guard your blocks like your qualifying slot.' }
              ]
            },
            {
              heading: 'Time Blocking: Your Pit Wall Strategy',
              type: 'schedule-example',
              body: 'A simple time-blocked day for an emerging leader:',
              schedule: [
                { time: '08:00–09:30', label: 'Deep Work', color: '#00C853', desc: 'Your most important strategic task. No meetings. No email.' },
                { time: '09:30–12:00', label: 'Team & Collaboration', color: '#60A0FF', desc: '1:1s, standups, reviews. High-energy connection work.' },
                { time: '12:00–13:00', label: 'Lunch & Recovery', color: '#9EAFC2', desc: 'Non-negotiable. Recovery is part of race strategy.' },
                { time: '13:00–15:00', label: 'Project Work', color: '#FFB800', desc: 'Focused project and development work.' },
                { time: '15:00–17:00', label: 'Admin & Comms', color: '#FF6B00', desc: 'Email, reports, admin. Lower cognitive load period.' },
                { time: '17:00–17:30', label: 'Daily Debrief', color: '#9EAFC2', desc: 'Review, plan tomorrow. Finish strong.' }
              ]
            }
          ]
        }
      },
      {
        id: 'stop4',
        label: 'PIT STOP 4',
        title: 'Energy Management',
        icon: '⚡',
        sector: 'Sector 4 — La Rascasse',
        description: 'You don\'t manage time — you manage energy. Here\'s how.',
        trackX: 280, trackY: 360,
        content: {
          intro: `A Formula One driver at the end of a race has lost several kilograms in sweat and experienced G-forces that would make most people black out. Managing energy is as important as managing time — and most managers completely ignore it.`,
          sections: [
            {
              heading: 'Your Ultradian Rhythm',
              type: 'insight-card',
              body: 'Your brain works in 90-minute cycles of high focus followed by a dip. Research by Peretz Lavie and Nathaniel Kleitman shows this "ultradian rhythm" means you have about 4-5 genuine high-performance windows per day.',
              callout: '💡 Schedule your hardest work during your natural high-energy windows. Use the dips for admin, emails and routine tasks.'
            },
            {
              heading: 'The Four Energy Pillars',
              type: 'list-cards',
              items: [
                { icon: '😴', title: 'Physical Energy', body: 'Sleep is your pit stop. 7-9 hours consistently. Exercise 3-4 times per week. These are not luxuries — they are performance requirements.', fix: 'Treat sleep as a work commitment, not an option.' },
                { icon: '🍎', title: 'Nutritional Energy', body: 'Blood sugar crashes destroy focus. Avoid heavy lunches before afternoon deep work. Stay hydrated — 2% dehydration reduces cognitive performance by up to 10%.', fix: 'Eat light at lunch. Keep water on your desk. Avoid mid-afternoon sugar.' },
                { icon: '💭', title: 'Emotional Energy', body: 'Anxiety, conflict and unresolved issues drain mental energy constantly — even when you\'re not thinking about them.', fix: 'Process, don\'t suppress. Short journaling, coaching or trusted colleague conversations help.' },
                { icon: '🧠', title: 'Mental Energy', body: 'Every decision depletes your cognitive energy. This is "decision fatigue" — the same effect that caused the afternoon performance dip in Steve Jobs\' famous interviews.', fix: 'Automate low-stakes decisions. Batch decisions into one session. Protect mornings for your most demanding thinking.' }
              ]
            }
          ]
        }
      }
    ]
  },

  lap3: {
    title: 'Race Strategy',
    subtitle: 'Apply your knowledge. Every activity earns points. All activities must be completed to advance.',

    priorityMatrixTasks: [
      { id: 'task1', text: 'Performance review overdue by 2 days for team member', correctQuadrant: 'q1', hint: 'People issues that have been delayed become urgent AND important quickly.' },
      { id: 'task2', text: 'Escalated customer complaint received 90 minutes ago', correctQuadrant: 'q1', hint: 'Customer-facing crises with a time element = Urgent and Important.' },
      { id: 'task3', text: 'Strategic planning session for next financial year', correctQuadrant: 'q2', hint: 'Important for the future, but no immediate deadline. Classic Q2.' },
      { id: 'task4', text: 'Your own leadership development and skill building', correctQuadrant: 'q2', hint: 'Vital for long-term performance. Never urgent enough to happen without scheduling.' },
      { id: 'task5', text: 'Colleague asking for quick feedback on their presentation', correctQuadrant: 'q3', hint: 'It feels urgent to THEM. But is it important to YOUR outcomes? Delegate or timebox.' },
      { id: 'task6', text: 'Routine weekly status report for head office', correctQuadrant: 'q3', hint: 'Required but not strategic. Could be delegated or templated.' },
      { id: 'task7', text: 'Scrolling through LinkedIn during working hours', correctQuadrant: 'q4', hint: 'Feels productive. Isn\'t. Eliminate or strictly timebox.' },
      { id: 'task8', text: 'Reading non-work news during the working day', correctQuadrant: 'q4', hint: 'No urgency. No importance to your role. Classic Q4 time thief.' }
    ],

    scheduleActivities: [
      { id: 'sched1', label: '🔬 Deep work on strategic project', optimalSlot: '08:00', reason: 'Your cognitive energy peaks in the morning. Protect this window for your hardest thinking.' },
      { id: 'sched2', label: '🤝 Team morning standup (15 min)', optimalSlot: '09:30', reason: 'After deep work. Brief, energising, sets the team direction for the day.' },
      { id: 'sched3', label: '👤 1:1 with a team member', optimalSlot: '10:30', reason: 'Mid-morning is ideal — both you and your team member are focused and fresh.' },
      { id: 'sched4', label: '📧 Email and communications batch', optimalSlot: '13:00', reason: 'Post-lunch is a lower-energy period — perfect for reactive, lower-cognitive tasks.' },
      { id: 'sched5', label: '📊 Admin tasks and reporting', optimalSlot: '15:00', reason: 'Energy is waning. Admin work matches your afternoon cognitive level.' },
      { id: 'sched6', label: '📋 Daily review and plan for tomorrow', optimalSlot: '17:00', reason: 'Close the day with clarity. This 15-minute investment saves an hour tomorrow.' }
    ],
    scheduleSlots: ['08:00', '09:30', '10:30', '13:00', '15:00', '17:00'],

    spotMistakes: [
      {
        id: 'mistake1',
        scenario: 'Jordan starts the day by opening their inbox and spending 90 minutes responding to every email before doing anything else.',
        items: [
          { id: 'm1a', text: 'Starts with email before high-priority work', isMistake: true, explanation: 'Your best cognitive energy is wasted on reactive tasks. Email should follow deep work.' },
          { id: 'm1b', text: 'Responds to emails on the same day they arrive', isMistake: false, explanation: 'Timely responses are fine. The mistake is doing this FIRST.' },
          { id: 'm1c', text: 'Spends 90 minutes on email alone', isMistake: true, explanation: 'Unbounded email time is a classic trap. Set a 30-minute timebox for email processing.' }
        ]
      },
      {
        id: 'mistake2',
        scenario: 'Sam accepts every meeting invitation and attends six 1-hour meetings on Tuesday. By 5pm, no strategic work has been done.',
        items: [
          { id: 'm2a', text: 'Accepts all meeting invitations without review', isMistake: true, explanation: 'Every meeting should earn its place on your calendar. Ask: is my presence essential?' },
          { id: 'm2b', text: 'Has meetings with colleagues and stakeholders', isMistake: false, explanation: 'Meetings have a place. The problem is volume and necessity, not meetings themselves.' },
          { id: 'm2c', text: 'Has no blocked time for strategic work on their calendar', isMistake: true, explanation: 'If it\'s not in the calendar, it won\'t happen. Block deep work time before others book it.' }
        ]
      },
      {
        id: 'mistake3',
        scenario: 'Priya keeps her phone on her desk with all notifications on and takes every call and message as it comes throughout the day.',
        items: [
          { id: 'm3a', text: 'Has her phone visible and accessible at her desk', isMistake: true, explanation: 'Even a visible phone reduces cognitive capacity by up to 20%, even if you don\'t look at it.' },
          { id: 'm3b', text: 'Responds to urgent calls from her team', isMistake: false, explanation: 'Being reachable for genuine emergencies is appropriate. The problem is all notifications.' },
          { id: 'm3c', text: 'Has all notifications enabled throughout the day', isMistake: true, explanation: 'Every notification is a micro-interruption. Each one costs recovery time. Batch communications.' }
        ]
      }
    ],

    decisionScenarios: [
      {
        id: 'decision1',
        context: 'It\'s Monday morning. You have a complex strategy document to finish by Wednesday. A colleague asks if you can help them prepare for their presentation — it will take about 2 hours.',
        question: 'What do you do?',
        options: [
          { text: 'Help your colleague immediately — relationships matter', points: 5, feedback: 'You\'re right that relationships matter. But sacrificing your critical deadline damages your credibility and performance. A boundary here is appropriate.' },
          { text: 'Explain you have a key deadline and offer to review their slides briefly (30 min) before Thursday', points: 25, feedback: 'Excellent. You protect your priority while maintaining the relationship. This is the leadership move. Brief, scheduled support is better than unlimited reactive help.' },
          { text: 'Decline entirely — your deadline is your priority', points: 10, feedback: 'Your instinct to protect your priority is right, but a complete decline damages the relationship unnecessarily. A brief, scheduled slot is a better solution.' }
        ]
      },
      {
        id: 'decision2',
        context: 'Your inbox has 45 new emails. You are about to start your planned deep work block (your most important task of the day). It\'s 8:15am.',
        question: 'What is your best move?',
        options: [
          { text: 'Process all 45 emails first so you can focus on the deep work with a clear inbox', points: 5, feedback: 'This is the classic trap. By the time you clear the inbox, your peak cognitive energy is gone — and more emails have arrived. Inbox zero is not the goal; impact is.' },
          { text: 'Do your deep work block first, then process email at 1pm as scheduled', points: 25, feedback: 'Perfect. Your deep work block uses your peak energy for your highest-value work. The emails will wait — and can be handled efficiently in batch at a lower-energy time.' },
          { text: 'Quickly scan for anything critical, then do your deep work', points: 20, feedback: 'Good instinct. A 5-minute scan for genuine emergencies is a reasonable compromise, as long as "scan" doesn\'t become "reply to everything." Stay disciplined.' }
        ]
      },
      {
        id: 'decision3',
        context: 'One of your team members frequently comes to you with questions throughout the day. They are talented but lacks confidence. You are finding it increasingly difficult to complete your own work.',
        question: 'What is the most effective long-term approach?',
        options: [
          { text: 'Answer questions as they come — your door is always open', points: 5, feedback: 'Always-open access feels supportive but actually prevents your team member from developing confidence. It also makes your own focus impossible. Both of you lose in the long run.' },
          { text: 'Schedule a daily 15-minute \'surgery\' session and ask them to batch questions for that time', points: 25, feedback: 'Brilliant. This develops their autonomy (they must attempt answers before the session), protects your deep work time, and creates a predictable support structure. This is what great managers do.' },
          { text: 'Tell them to figure it out themselves and only come to you for serious issues', points: 10, feedback: 'The intention to build autonomy is right, but this approach without structure can feel unsupportive and increase anxiety. A structured \'surgery\' session is a kinder and more effective approach.' }
        ]
      }
    ]
  },

  lap4: {
    title: 'Race Simulation',
    subtitle: 'It\'s race day. Manage your working day under pressure. Every decision changes your performance.',
    startTime: '09:00',
    initialStats: { energy: 100, timeAvailable: 100, stress: 10, performance: 80, confidence: 5 },

    events: [
      {
        id: 'event1',
        time: '09:05',
        type: 'INCOMING MESSAGE',
        icon: '📧',
        title: '47 New Emails',
        description: 'You open your laptop on Monday morning. 47 new emails have arrived since Friday. Your deep work block starts now.',
        options: [
          { text: 'Start at the top and work through all 47 emails immediately', effects: { energy: -15, time: -25, stress: +20, performance: -10 }, feedback: 'Your deep work window is gone. You\'ve spent your best cognitive energy on reactive tasks. High performers protect their morning for their most important work.', quality: 'poor' },
          { text: 'Scan for genuinely urgent items only (5 min), then start deep work', effects: { energy: -3, time: -5, stress: +5, performance: +10 }, feedback: 'Smart. A quick triage check for genuine emergencies, then straight into deep work. Your peak energy is protected for your highest-value task.', quality: 'good' },
          { text: 'Ignore email entirely and go straight to deep work — email at 1pm as planned', effects: { energy: 0, time: 0, stress: -5, performance: +15 }, feedback: 'Bold and effective. Your deep work block delivers maximum output. Email will be handled in batch at a low-energy time. This is what high performers do.', quality: 'excellent' }
        ]
      },
      {
        id: 'event2',
        time: '10:30',
        type: 'MANAGER REQUEST',
        icon: '📋',
        title: 'Urgent Report Request',
        description: 'Your manager messages: "Can you get me a full performance report by 3pm today? The board meeting was moved forward." It will take approximately 2 hours to produce.',
        options: [
          { text: 'Stop everything and start the report immediately', effects: { energy: -15, time: -30, stress: +25, performance: -5 }, feedback: 'You\'ve abandoned your planned work. While responding to your manager is important, stopping abruptly and reactively creates stress and disrupts your flow. A brief plan would help.', quality: 'fair' },
          { text: 'Acknowledge immediately, assess your current work, block 1pm–3pm for the report', effects: { energy: -5, time: -10, stress: +10, performance: +10 }, feedback: 'Excellent. You\'ve acknowledged the request, communicated your plan, and protected time for delivery. This shows confident self-management — exactly what managers want to see.', quality: 'excellent' },
          { text: 'Delegate the data gathering to a team member while you complete a section yourself', effects: { energy: -5, time: -5, stress: +5, performance: +15 }, feedback: 'Strategic delegation. You use your team appropriately, maintain quality, and protect your focus. This is what leaders do. Make sure you brief clearly and check the output.', quality: 'excellent' }
        ]
      },
      {
        id: 'event3',
        time: '11:15',
        type: 'TEAM INTERRUPTION',
        icon: '💬',
        title: 'Team Member Stuck',
        description: 'Alex from your team knocks on your door: "Sorry to interrupt — I\'m completely stuck on the client proposal. Can you spend 20 minutes helping me?" You are mid-flow on a complex problem.',
        options: [
          { text: 'Stop your work immediately and help Alex for as long as needed', effects: { energy: -15, time: -20, stress: +15, performance: -15 }, feedback: 'You\'ve broken your flow and reinforced that interrupting is always acceptable. It takes 23 minutes to return to the same level of focus. Alex is learning to depend on you for unblocking.', quality: 'poor' },
          { text: '"I\'m mid-flow — give me 10 minutes to reach a stop point, then let\'s do 20 minutes."', effects: { energy: -5, time: -10, stress: +5, performance: +5 }, feedback: 'Professional and effective. You protect your flow, set a clear expectation, and give Alex focused, undivided help. This also models good self-management for your team.', quality: 'good' },
          { text: 'Ask Alex what they have tried so far and what they think the answer might be', effects: { energy: -3, time: -5, stress: 0, performance: +10 }, feedback: 'Coaching move. This develops Alex\'s problem-solving capability, often surfaces the answer without your input, and takes minimal time. Long-term this reduces future interruptions.', quality: 'excellent' }
        ]
      },
      {
        id: 'event4',
        time: '12:30',
        type: 'CUSTOMER ISSUE',
        icon: '🚨',
        title: 'Escalated Customer Complaint',
        description: 'An urgent email arrives from the Head of Customer Success: a key client is threatening to leave following a service failure last week. They need a response plan by end of day.',
        options: [
          { text: 'Drop everything and handle the client personally right now', effects: { energy: -20, time: -25, stress: +30, performance: +5 }, feedback: 'You\'ve responded urgently, but reactively. You\'ve burned energy and time without a plan. A calm, structured response with the right people involved would be more effective.', quality: 'fair' },
          { text: 'Acknowledge immediately, brief your customer success lead, agree a response plan by 3pm', effects: { energy: -10, time: -15, stress: +10, performance: +20 }, feedback: 'Leadership response. You own the situation, involve the right people, set a clear timeline, and don\'t drop everything reactively. The client gets a considered, professional response.', quality: 'excellent' },
          { text: 'Forward to the customer success team and ask them to handle it', effects: { energy: -2, time: -5, stress: +5, performance: -10 }, feedback: 'You\'ve protected your time but abdicated responsibility for a significant issue. As the manager, you need to be in the loop and make the call. Delegation requires oversight.', quality: 'poor' }
        ]
      },
      {
        id: 'event5',
        time: '14:00',
        type: 'CALENDAR CONFLICT',
        icon: '🗓',
        title: 'Double-Booked Meeting',
        description: 'You realise you\'ve been double-booked. Your 1:1 with your team member Taylor overlaps with a department-wide strategy meeting. Both feel important.',
        options: [
          { text: 'Cancel the 1:1 with Taylor — the strategy meeting takes priority', effects: { energy: -5, time: 0, stress: +10, performance: -5 }, feedback: 'Cancelling 1:1s repeatedly damages trust and team development. Your people need to know they are a priority. Review whether the strategy meeting truly requires your presence.', quality: 'fair' },
          { text: 'Skip the strategy meeting — Taylor needs the 1:1 more', effects: { energy: 0, time: 0, stress: +5, performance: 0 }, feedback: 'Context matters. If the strategy meeting requires your input or decision, skipping has consequences. Review both commitments before deciding.', quality: 'fair' },
          { text: 'Attend the first 30 min of strategy, leave with a colleague to represent you, reschedule Taylor\'s 1:1 with an apology', effects: { energy: -5, time: -5, stress: +5, performance: +10 }, feedback: 'Navigating conflicts professionally. You contribute to the strategy session, maintain the relationship with Taylor, and communicate proactively. This is the leadership move.', quality: 'excellent' }
        ]
      },
      {
        id: 'event6',
        time: '15:30',
        type: 'UNEXPECTED CRISIS',
        icon: '⚠',
        title: 'System Outage',
        description: 'The company\'s main CRM system has crashed. Your team is unable to process orders. Customers are calling. Your manager is in a different city. You are the most senior person in the office.',
        options: [
          { text: 'Panic, try to fix the technical issue yourself, and send out urgent emails', effects: { energy: -25, time: -20, stress: +40, performance: -20 }, feedback: 'When you own a crisis, others look to you for calm. Panic is contagious. A structured response — triage, communicate, delegate, review — is far more effective than reactive firefighting.', quality: 'poor' },
          { text: 'Immediately brief the IT team, set up a comms channel, delegate a customer-response owner, update your manager', effects: { energy: -10, time: -15, stress: +15, performance: +20 }, feedback: 'Crisis leadership. You stay calm, mobilise the right people quickly, communicate with stakeholders, and maintain visibility for your manager. This is how leaders respond under pressure.', quality: 'excellent' },
          { text: 'Wait for IT to resolve it and tell the team to hold off until the system comes back', effects: { energy: -5, time: 0, stress: +20, performance: -15 }, feedback: 'Passive leadership in a crisis. Customers are waiting, the team is uncertain, and your manager is unaware. Proactive communication and structured response are needed even before the technical fix.', quality: 'poor' }
        ]
      },
      {
        id: 'event7',
        time: '16:30',
        type: 'END OF DAY',
        icon: '🏁',
        title: 'Wind-Down Time',
        description: 'You have 30 minutes before the end of the working day. Your planned daily review was squeezed by today\'s events. Your desk has papers, your inbox has 12 new messages, and your notebook has half-finished notes.',
        options: [
          { text: 'Stay late to clear the inbox and tidy your workspace', effects: { energy: -15, time: -10, stress: +10, performance: -5 }, feedback: 'Working late occasionally is fine, but as a habit it signals poor time management and reduces recovery. A 15-minute structured close is more effective than 45 minutes of late overrun.', quality: 'fair' },
          { text: 'Do a 15-minute review: capture tomorrow\'s top 3 priorities, note 3 things that went well, close down mindfully', effects: { energy: +5, time: 0, stress: -10, performance: +15 }, feedback: 'The champion\'s close. Research shows this 15-minute ritual improves next-day performance significantly, reduces decision fatigue in the morning, and creates psychological closure. Do this every day.', quality: 'excellent' },
          { text: 'Leave it — tomorrow is a fresh start. Shut down and go home.', effects: { energy: +5, time: 0, stress: -5, performance: -10 }, feedback: 'Recovery is important, but "fresh start" is a myth without intention. Tomorrow you\'ll spend 30 minutes trying to remember where you left off. A brief daily close prevents this.', quality: 'fair' }
        ]
      }
    ],

    endings: [
      { minScore: 85, label: 'POLE POSITION', message: 'Exceptional race management. You handled every situation with clarity, calmness and strategic thinking. Your team noticed. Your manager noticed. Championship leadership.' },
      { minScore: 65, label: 'POINTS FINISH', message: 'A strong performance with some decisions to review. You managed the pressure well in key moments. Analyse your data and identify one habit to sharpen before the next race.' },
      { minScore: 40, label: 'MIDFIELD FINISH', message: 'You completed the race — that matters. Some reactive patterns cost you performance today. The debrief will highlight your key development opportunities.' },
      { minScore: 0, label: 'RACE INCIDENT', message: 'A challenging race. The pressure got to you at key moments. This is valuable data. Every great driver has had difficult races — what defines them is how they learn from it.' }
    ]
  },

  pitChallenge: {
    title: 'Pit Stop Challenge',
    subtitle: '90 seconds. 10 questions. Can you handle the pressure?',
    timeLimit: 90,
    questions: [
      {
        id: 'q1', type: 'mc',
        question: 'In the Eisenhower Matrix, where should "strategic planning for next year" be placed?',
        options: ['Q1: Do First', 'Q2: Schedule', 'Q3: Delegate', 'Q4: Eliminate'],
        correct: 1,
        explanation: 'Strategic planning is Important but rarely Urgent — classic Q2. Leaders who neglect Q2 find themselves permanently firefighting in Q1.'
      },
      {
        id: 'q2', type: 'tf',
        question: 'True or False: The best time to check email is first thing in the morning before starting any other work.',
        correct: false,
        explanation: 'False. Morning is your peak cognitive energy period. Checking email first hands your best hours to others\' priorities. Batch email at lower-energy times.'
      },
      {
        id: 'q3', type: 'mc',
        question: 'Research shows that after a single interruption, it takes an average of how long to fully return to deep focus?',
        options: ['5 minutes', '10 minutes', '23 minutes', '45 minutes'],
        correct: 2,
        explanation: 'Gloria Mark\'s research at UC Irvine found 23 minutes 15 seconds to fully regain focus. This is why protecting deep work time is critical.'
      },
      {
        id: 'q4', type: 'tf',
        question: 'True or False: A visible phone on your desk reduces cognitive capacity even if you don\'t look at it.',
        correct: true,
        explanation: 'True. Research from the University of Texas found that the mere presence of a smartphone — even face-down — reduces available cognitive capacity. Put it in a drawer.'
      },
      {
        id: 'q5', type: 'mc',
        question: 'The "Big Rocks" planning concept refers to:',
        options: ['Large office furniture', 'Your 3 most important weekly outcomes', 'Difficult team members', 'Major company projects only'],
        correct: 1,
        explanation: 'Big Rocks = your most important priorities for the week. Schedule these first, or the "gravel" (small tasks) will fill all your available time.'
      },
      {
        id: 'q6', type: 'mc',
        question: 'Which Q3 task is BEST to delegate to a capable team member?',
        options: ['A customer escalation that affects contract renewal', 'Your own 1:1 meetings with the team', 'Compiling a routine weekly status report', 'Making a redundancy decision'],
        correct: 2,
        explanation: 'Routine reports are urgent (need doing this week) but not important enough to require your personal attention. Delegating them develops the team and frees your capacity.'
      },
      {
        id: 'q7', type: 'tf',
        question: 'True or False: Saying yes to everything makes you a more effective leader.',
        correct: false,
        explanation: 'False. Every yes is a no to something more important. Effective leaders protect their capacity for their highest-value work by making deliberate trade-offs.'
      },
      {
        id: 'q8', type: 'mc',
        question: 'Your ultradian rhythm refers to:',
        options: ['Your annual performance cycle', 'Natural 90-minute high-focus cycles your brain follows', 'Your daily sleep-wake cycle', 'Your career progression pattern'],
        correct: 1,
        explanation: 'The ultradian rhythm is a 90-minute biological cycle. During the high phase, your focus and performance peak. Schedule demanding work during these windows.'
      },
      {
        id: 'q9', type: 'mc',
        question: 'A new manager consistently starts their week without a plan. The most likely consequence is:',
        options: ['More creativity due to flexibility', 'Better response to emerging opportunities', 'Reactive firefighting and unfinished priorities', 'Stronger team relationships'],
        correct: 2,
        explanation: 'Without a weekly plan, you default to whatever feels urgent — which is usually other people\'s priorities. A 30-minute planning session returns five or more hours of reclaimed focus.'
      },
      {
        id: 'q10', type: 'tf',
        question: 'True or False: The goal of productivity is to do more tasks, faster.',
        correct: false,
        explanation: 'False. The goal of productivity is to achieve more of what matters, with less wasted effort. More tasks ≠ more impact. Focus on the right things, not more things.'
      }
    ]
  },

  coaching: {
    coach: { name: 'Alex Chen', title: 'Race Engineer · Productivity Specialist' },
    stages: [
      {
        id: 'stage1',
        coachMessage: `Good drive today. Before we go through the telemetry, I want to ask you something direct: when you look at your typical working week, what would you say is the single biggest drain on your productive time?`,
        options: [
          { text: 'Probably emails and messages — I\'m constantly reacting to them', nextStage: 'stage2a' },
          { text: 'Too many meetings that don\'t seem necessary', nextStage: 'stage2b' },
          { text: 'Constant interruptions from my team', nextStage: 'stage2c' },
          { text: 'I honestly struggle to prioritise — everything feels urgent', nextStage: 'stage2d' }
        ]
      },
      {
        id: 'stage2a',
        coachMessage: `Email is the number one time thief for most managers. Here\'s the brutal truth: every time you check email reactively, you\'re letting someone else set your agenda. What would it look like if you only checked email three times a day — at 9am, 1pm and 4pm?`,
        options: [
          { text: 'Honestly, it would free up huge amounts of time', nextStage: 'stage3' },
          { text: 'I\'m worried I\'d miss something urgent', nextStage: 'stage3' }
        ]
      },
      {
        id: 'stage2b',
        coachMessage: `Meeting overload is real — and it\'s a leadership issue as much as a personal one. Here\'s a question: in your last five meetings, how many genuinely required your presence and couldn\'t have been handled by an update or a note?`,
        options: [
          { text: 'Maybe two or three — the rest I could have skipped', nextStage: 'stage3' },
          { text: 'Most of them — I feel I need to be visible', nextStage: 'stage3' }
        ]
      },
      {
        id: 'stage2c',
        coachMessage: `Team interruptions are often a symptom of something deeper — either your team doesn\'t feel confident making decisions, or they haven\'t been given clear enough expectations. Which feels closer to your situation?`,
        options: [
          { text: 'They lack confidence — they always want my approval', nextStage: 'stage3' },
          { text: 'I haven\'t set clear enough expectations of when to come to me', nextStage: 'stage3' }
        ]
      },
      {
        id: 'stage2d',
        coachMessage: `That feeling of everything being urgent is exhausting — and it\'s one of the most common traps for new managers. The Eisenhower Matrix you explored today directly addresses this. What\'s one thing from today that you could use that framework on immediately?`,
        options: [
          { text: 'My inbox — I could apply it to decide what really needs my response', nextStage: 'stage3' },
          { text: 'My team\'s requests — not everything needs to go through me', nextStage: 'stage3' }
        ]
      },
      {
        id: 'stage3',
        coachMessage: `Good insight. Now here\'s where most people get stuck: they know what to do, but they don\'t do it. The research on habit formation is clear — you need a specific trigger, a small action, and an immediate reward. What\'s one micro-habit you could start tomorrow morning?`,
        options: [
          { text: 'I\'ll block 90 minutes of deep work before opening email', nextStage: 'stage4' },
          { text: 'I\'ll do a 10-minute plan at the start of each day', nextStage: 'stage4' },
          { text: 'I\'ll put my phone away during my focus blocks', nextStage: 'stage4' }
        ]
      },
      {
        id: 'stage4',
        coachMessage: `That\'s a strong commitment. The champions I\'ve worked with don\'t try to change everything at once — they pick one thing, nail it for 30 days, and then add the next habit. Now, what might get in the way of you actually doing this next week?`,
        options: [
          { text: 'My manager or team demanding my attention in that window', nextStage: 'stage5' },
          { text: 'I might forget or slip back into old patterns', nextStage: 'stage5' },
          { text: 'Honestly, I don\'t know — that\'s part of the challenge', nextStage: 'stage5' }
        ]
      },
      {
        id: 'stage5',
        coachMessage: `You\'ve just done something most people skip — you\'ve pre-mortemed it. You\'ve thought about what might stop you before it happens. That\'s strategic thinking. \n\nHere\'s your final challenge: on a scale of 1-10, how committed are you to trying this one change next week?`,
        options: [
          { text: '10 — I\'m doing it. No question.', nextStage: null, points: 30, final: true },
          { text: '7-8 — I\'m motivated but being realistic', nextStage: null, points: 25, final: true },
          { text: '5-6 — I want to but I know my week will be chaos', nextStage: null, points: 20, final: true }
        ]
      }
    ],
    finalMessage: `That self-awareness is exactly what separates developing leaders from static ones. Whatever number you gave — the fact that you can identify it means you can work on it. Take your action plan from today and pin it somewhere visible. Review it every Monday morning for the next four weeks. I\'ll see you at the next circuit.`
  },

  gamification: {
    pointValues: {
      lap1Complete: 50,
      lap2PerStop: 25,
      lap3PerActivity: 50,
      lap4PerExcellent: 30,
      lap4PerGood: 20,
      pitChallengePerCorrect: 15,
      coachingCompletion: 100,
      actionPlanComplete: 100,
      moduleComplete: 100
    },
    badges: [
      { id: 'data_analyst', icon: '🔍', name: 'Data Analyst', description: 'Completed the Pre-Race Inspection' },
      { id: 'circuit_explorer', icon: '🗺', name: 'Circuit Explorer', description: 'Visited all four pit stops' },
      { id: 'strategist', icon: '♟', name: 'Race Strategist', description: 'Completed all Lap 3 activities' },
      { id: 'race_manager', icon: '🏎', name: 'Race Manager', description: 'Completed the Race Simulation' },
      { id: 'pit_pro', icon: '⚡', name: 'Pit Stop Pro', description: 'Completed the Pit Stop Challenge' },
      { id: 'team_player', icon: '💬', name: 'Team Player', description: 'Completed Pit Wall Coaching' },
      { id: 'champion', icon: '🏆', name: 'Grand Prix Champion', description: 'Completed the full module' },
      { id: 'pole_position', icon: '⭐', name: 'Pole Position', description: 'Achieved 90% or above overall' },
      { id: 'consistent', icon: '💡', name: 'Consistent Performer', description: 'Completed all four laps' },
      { id: 'fast_learner', icon: '🚀', name: 'Fast Learner', description: 'Completed the challenge with time to spare' }
    ]
  },

  // =====================================================
  // FUTURE MODULES FRAMEWORK — replace content only
  // Core modules planned for the F1 Precision Leadership series:
  // Circuit 1: Silverstone — Leading Self (Emotional Intelligence)
  // Circuit 2: Spa — Communication Under Pressure
  // Circuit 4: Singapore — Team Leadership by Night
  // Circuit 5: Suzuka — Performance Management
  // Circuit 6: Abu Dhabi — Strategic Thinking (Season Finale)
  // =====================================================
};

/*
 * ═══════════════════════════════════════════════════════════════════════════
 *  EVERYTHING PARTICIPANTS READ: edit the wording here.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Task screens are plain text: line breaks are kept exactly as typed.
 *  Words in {CURLY_BRACKETS} are filled in by the program. Keep them.
 *    {MATCH_KEY} / {MISMATCH_KEY}  the Stroop keys (set in CONFIG.STROOP.KEYS)
 *    {MIN} / {REST_MIN}            minutes (images / rest), from js/config.js
 *    {CONTACT}                     CONFIG.RESEARCHER_CONTACT
 *    {CONDITION_LABEL}             the image set ("Positive Prime") (debrief)
 *
 *  Where each text appears (in the order of the experiment):
 *    WELCOME_HTML ......... top of the first page ("your time is precious" thank-you)
 *    INFO_HTML ............ page 1: Participant Information Sheet        ← EDIT ME (ethics)
 *    CONSENT_* ............ page 2: Consent Form (separate page)        ← EDIT ME (ethics)
 *    TASK_INTRO ........... first task screen ("before you start": average-performance rule)
 *    STROOP.* ............. colour–word task (first run: GENERAL → PRACTICE → TEST_START;
 *                           later runs: RETURN)
 *    VAS_INTRO ............ before the first "how do you feel" rating
 *    MIST_BASELINE.* ...... arithmetic PRACTICE block (nothing at stake)
 *    MIST.* ............... arithmetic test (stressor: average rule, score scaled, reward)
 *    IMAGES.INTRO ......... before the images ("please pay attention …")
 *    IMAGES.CHECK_* ....... attention-check screen during the images
 *    DEBRIEF_HTML ......... last page                                    ← EDIT ME (ethics)
 *  Demographic and feedback QUESTIONS are in js/forms.js.
 */
window.TEXTS = {

  // ── Welcome / thank-you (very top of the first page; HTML) ────────────
  WELCOME_HTML: `
    <p><strong>Your time is precious, and we are grateful you are here.</strong></p>
    <p>We know how valuable your time is, and we would be honoured to have about
    30–40 minutes of it. Thank you for giving it to us.</p>`,

  // ── Page 1: Participant Information Sheet (HTML) ── EDIT ME ─────────
  INFO_HTML: `
    <h2 class="consent-title">PARTICIPANT INFORMATION SHEET</h2>
    <p class="consent-sub"><strong>[ETH22-6935] – Understanding the effect of Positive Prime on Brain Dynamics</strong></p>
    <h3>Who is conducting this research?</h3>
    <p>My name is Avinash Singh and I am an academic at UTS together with
    Chin-Teng Lin from the Faculty of Engineering and Information Technology.</p>
    <h3>What is the research about?</h3>
    <p>This project aims to understand how Positive Prime (an audio-visual
    presentation tool used to evoke emotions) impacts brain dynamics.</p>
    <p>The Positive Prime tool is created by a company called Positive Prime Pty Ltd.
    This company created the self-directed image presentation tool for mental wellbeing.</p>
    <h3>Why have I been invited?</h3>
    <p>You have shown interest in taking part in this study. To take part, you must
    meet the following selection criteria:</p>
    <ul>
      <li>Be 18 years or older;</li>
      <li>Should not be currently taking any of the following medications:
        <ul>
          <li>Anesthesia medication/drug to block physical pain, e.g., used during medical procedures like surgery;</li>
          <li>Pain management medication/drug to manage the subjective experience of pain (e.g., aspirin, ibuprofen, etc.);</li>
          <li>Mental disorder medication/drug to control mental and emotional disorder (e.g., antidepressants);</li>
          <li>Sleeping tablets;</li>
          <li>Any sedatives;</li>
          <li>Medications for epilepsy;</li>
        </ul></li>
      <li>Should have no prior history of drug and alcohol dependence, neurological, psychiatric or sleep disorders;</li>
      <li>Have a sleep-wake pattern where you would typically rise by at least 9am each morning, for a duration of at least 6 hours sleep per night or longer;</li>
      <li>Be a non-smoker; and</li>
      <li>Be willing to refrain from alcoholic drinks and caffeinated products 24 hours before each session.</li>
    </ul>
    <h3>What does my participation involve?</h3>
    <ol>
      <li>You will complete the study online, on your own laptop or desktop computer
          (phones and tablets cannot be used), in a single session of about 30–40 minutes.</li>
      <li>You will be asked some brief questions about yourself (for example your age,
          gender, education, eyesight, and whether you take medication that affects mood or thinking).</li>
      <li>You will be asked to perform timed mental arithmetic tasks and a colour–word
          attention task, to look at a series of images on your screen, and to rate how
          stressed, tense and calm you feel at several points. Background noise will play
          during part of the arithmetic task, so you will need your computer’s sound on.
          While viewing the images, you will sometimes be asked which of two pictures you
          have just seen.</li>
      <li>You will be assigned to view one of four sets of images.</li>
      <li>The study records your answers, response times and ratings, and whether the study
          window leaves full screen or loses focus (for example, if you switch to another
          browser tab). It does not use your webcam or microphone, and it does not ask for
          your name or email address.</li>
      <li>About 30 people will take part in each image condition (about 120 people in total).</li>
    </ol>
    <h3>Are there any risks/inconvenience?</h3>
    <p>Yes, there are some risks/inconveniences. Participants may encounter physical
    fatigue in the experiment.</p>
    <p>The arithmetic task is designed to be challenging, and you may feel brief, mild
    stress or frustration, which usually passes quickly. You may also feel some tiredness
    or eye strain from looking at the screen. You can stop at any time by closing the
    browser window.</p>
    <h3>Do I have to take part in this research project?</h3>
    <p>Participation in this study is completely voluntary. It is completely up to you
    whether you decide to take part. If you decide not to participate, or to withdraw
    from the study at any time, it will not affect your relationship with the researchers
    or the University of Technology Sydney. Participation or non-participation will have
    no bearing on student course progression or assessment.</p>
    <h3>What if I withdraw from this research project?</h3>
    <p>If you wish to withdraw from the study once it has started, you can do so at any
    time without having to give a reason, by closing the browser window, or by contacting
    the researcher.</p>
    <p>If you withdraw from the study, we will not collect additional personal information
    from you.</p>
    <h3>What will happen to information about me?</h3>
    <p>By signing the consent form, you consent to the research team collecting behavioural
    data and personal information about you for the research project. All this information
    will be treated confidentially with only the researchers listed having access to saved
    data, which will be kept on a university-hosted data server. Your information will only
    be used for the purpose of this research project, and it will only be disclosed with your
    permission, except as required by law.</p>
    <p>We plan to publish the results derived from collected behavioural data to reputed
    journals (e.g., Frontiers of Neuroscience) to advance scientific knowledge, which will be
    in a form that does not identify you by name.</p>
    <h3>What if I have any queries or concerns?</h3>
    <p>If you have concerns about the research, please feel free to contact us. Contact details are as follows:</p>
    <p><strong>Chief Investigator:</strong><br>
    Dr. Avinash Singh at <a href="mailto:avinash.singh@uts.edu.au">avinash.singh@uts.edu.au</a> or also at +61-412-358-347.<br>
    Prof. Chin-Teng Lin at <a href="mailto:chin-teng.lin@uts.edu.au">chin-teng.lin@uts.edu.au</a> or +61-439-071-643</p>
    <p><strong>NOTE:</strong><br>
    This study has been approved by the University of Technology Sydney Human Research Ethics
    Committee [UTS HREC]. If you have any concerns or complaints about any aspect of the conduct
    of this research, please contact the Ethics Secretariat on ph.: 9514 9772 or email:
    <a href="mailto:Research.Ethics@uts.edu.au">Research.Ethics@uts.edu.au</a>, and quote the UTS HREC
    reference number. Any matter raised will be treated confidentially, investigated and you will be
    informed of the outcome.</p>`,

  // ── Page 2: Consent Form (its own page, after the information sheet; EDIT ME) ─────────
  // Same wording as the approved Consent Form (Word document). Shown as:
  //   CONSENT_HTML        heading, intro and the "I understand…" statements
  //   CONSENT_RECORDED    tick boxes under "I agree to the following being recorded"
  //   CONSENT_PUBLICATION tick boxes under "I agree that the research data … may be published"
  //   CONSENT_CLOSING_HTML  contact line and the ethics NOTE
  // {CONTACT} is filled in from CONFIG.RESEARCHER_CONTACT.
  CONSENT_HTML: `
    <h2 class="consent-title">CONSENT FORM</h2>
    <p class="consent-sub"><strong>[ETH22-6935] – Understanding the effect of Positive Prime on Brain Dynamics</strong></p>
    <p>I agree to participate in the research project
    <strong><em>Understanding the effect of Positive Prime on Brain Dynamics
    (UTS HREC ETH22-6935)</em></strong> being conducted by Avinash Singh
    (avinash.singh@uts.edu.au) and Stanley Lam (stanleytszkin.lam@uts.edu.au)
    of the University of Technology, Sydney. This research has been funded by
    the Australian Research Council.</p>
    <p>I have read the 'Participant Information Sheet'.</p>
    <p>I confirm I am 18 years old and above.</p>
    <p>I understand the purposes, procedures and risks of the research as
    described in the Participant Information Sheet.</p>
    <p>I understand that the task is designed to be challenging and that
    performance feedback will be provided.</p>
    <p>I understand that some aspects of the study procedures will not be fully
    explained until after participation.</p>
    <p>I understand that I can contact the research team with any questions
    before or after taking part.</p>
    <p>I freely agree to participate in this research project as described and
    understand that I am free to withdraw at any time without affecting my
    relationship with the researchers or the University of Technology Sydney.</p>
    <p>I understand that I give my consent by ticking the consent boxes on the
    first page of the online study, and that no signature is required. I can
    save or print the Participant Information Sheet and this form to keep.</p>`,

  CONSENT_RECORDED_INTRO: "I agree to the following being recorded:",
  CONSENT_RECORDED: [
    { name: "rec_responses", required: true,
      text: "My online responses (answers, response times and ratings)" },
    { name: "rec_browser", required: true,
      text: "My browser activity during the study (for example, leaving full screen or switching tabs)" },
  ],

  CONSENT_MIDDLE_HTML: `
    <p>I agree to keep confidential all information including all conversations
    and discussions, materials and methods provided to me by the UTS research team.</p>
    <p>I understand that the study does not collect my name or email address,
    that my data will be identified only by a participant code, and that my
    data will be stored in secure storage that only the research team can access.</p>`,

  CONSENT_PUBLICATION_INTRO: "I agree that the research data gathered from this project may be published in a form that:",
  CONSENT_PUBLICATION: [
    { name: "pub_no_identify", required: true,
      text: "Does not identify me in any way" },
    { name: "pub_future_research", required: false,
      text: "May be used for future research purposes (optional)" },
  ],

  CONSENT_CLOSING_HTML: `
    <p>I am aware that I can contact {CONTACT} if I have any concerns about the research.</p>
    <p><strong>NOTE:</strong><br>
    This study has been approved by the University of Technology Sydney Human
    Research Ethics Committee [UTS HREC]. If you have any concerns or complaints
    about any aspect of the conduct of this research, please contact the Ethics
    Secretariat on ph.: 9514 9772 or email:
    <a href="mailto:Research.Ethics@uts.edu.au">Research.Ethics@uts.edu.au</a>,
    and quote the UTS HREC reference number. Any matter raised will be treated
    confidentially, investigated and you will be informed of the outcome.</p>`,

  // Final tick boxes (the participant's consent). All must be ticked to continue.
  CONSENT_FINAL: [
    { name: "age18", required: true, text: "I am 18 years or older." },
    { name: "agree", required: true, text: "I have read the information and the consent form above and agree to take part." },
  ],

  // ── First task screen (step "intro"): the average-performance rule ────
  TASK_INTRO: `BEFORE YOU START

You will now do a series of short tasks.

IMPORTANT
To be selected for the results, your performance must be
in the AVERAGE range or better, compared with other participants.
Please stay focused and do your best on every task.

Stay in full screen, do not switch to other tabs or windows,
and keep your hands on the keyboard.

Press SPACE to continue.`,

  // ── VAS ("how do you feel"), shown before the first rating ────────────
  VAS_INTRO: `HOW DO YOU FEEL?

A few times during the study you will be asked how you feel right now.

Click anywhere on the line to give your answer
(you can click again or drag to change it), then click Confirm.

Press SPACE to continue.`,

  // ── Stroop: colour–word match task (2 keys) ───────────────────────────
  STROOP: {
    // How the keys are named on screen.
    KEY_LABELS: { left: "← LEFT arrow", right: "RIGHT arrow →" },
    // Words in the reminder at the bottom of the screen during the task.
    REMINDER_MATCH: "MATCH",
    REMINDER_MISMATCH: "NO MATCH",

    GENERAL: `COLOUR–WORD TEST

A colour word (RED, GREEN, BLUE or YELLOW) will appear,
printed in a coloured ink.

Decide whether the INK COLOUR matches the WORD.

{MATCH_KEY}   =   YES, they match
{MISMATCH_KEY}   =   NO, they do not match

Keep one finger on each arrow key.
Respond as quickly and accurately as possible.

Press SPACE to continue.`,

    PRACTICE: `PRACTICE

First, a short practice. After each answer you will see
whether it was correct.

{MATCH_KEY}  =  MATCH          {MISMATCH_KEY}  =  NO MATCH

Press SPACE to begin the practice.`,

    // Shown instead of PRACTICE + TEST_START when the practice is switched off.
    TEST_START_NO_PRACTICE: `The test begins now.

{MATCH_KEY}  =  MATCH          {MISMATCH_KEY}  =  NO MATCH

Respond as quickly and accurately as possible.

Press SPACE to begin.`,

    TEST_START: `PRACTICE COMPLETE

Now the real test begins. There is no more feedback.

{MATCH_KEY}  =  MATCH          {MISMATCH_KEY}  =  NO MATCH

Respond as quickly and accurately as possible.

Press SPACE to begin.`,

    RETURN: `COLOUR–WORD TEST (again)

The same task as before.
Does the INK COLOUR match the WORD?

{MATCH_KEY}  =  YES, MATCH
{MISMATCH_KEY}  =  NO MATCH

Respond as quickly and accurately as possible.

Press SPACE to begin.`,

    END: `Task complete. Thank you!

Press SPACE to continue.`,

    FEEDBACK: { correct: "Correct", incorrect: "Incorrect", too_slow: "Too slow" },
  },

  // ── MIST baseline = arithmetic PRACTICE block (nothing at stake) ──────
  MIST_BASELINE: {
    INTRO: `ARITHMETIC: PRACTICE BLOCK

This is a practice block. Nothing is at stake here:
your answers in this block are NOT scored and do not count.
Use it to get used to the task.

Solve each problem. Every answer is a single digit from 0 to 9.
Type it with the NUMBER KEYS at the top of your keyboard
(your choice lights up on the dial), then press ENTER.
BACKSPACE clears your choice.

There is no time limit. Work at your own comfortable pace,
but please keep going without breaks.

Press SPACE to begin the practice.`,

    END: `Practice complete.

Press SPACE to continue.`,

    // Feedback after each practice answer (CONFIG.MIST_BASELINE.SHOW_FEEDBACK).
    FEEDBACK: { correct: "CORRECT", incorrect: "INCORRECT", no_answer: "NO ANSWER" },
  },

  // ── MIST stressor: the test that "counts" ─────────────────────────────
  MIST: {
    INTRO: `MENTAL ARITHMETIC TEST: THIS ONE COUNTS

Now the real test begins. Unlike the practice, this block is scored.

Your performance must be in the AVERAGE range (the white zone) or better.
Your correct responses will be scaled at the end to calculate your score,
and this score decides whether you qualify for the monetary reward.

Each problem now has a TIME LIMIT. A countdown shows the time left.
If the time runs out, the problem counts as wrong.
Type your answer with the number keys and press ENTER.

This part plays background noise. Please keep your sound on.

Press SPACE to continue.`,

    // Optional timed practice (only if CONFIG.MIST.N_PRACTICE_TRIALS > 0).
    PRACTICE: `PRACTICE

You will now solve a few problems with the countdown timer active.
Select your answer and press ENTER before time runs out.

Press SPACE to begin.`,

    // Title of the screen that explains the performance bar.
    BAR_TITLE: "STRESS TEST",
    BAR_ZONES: ["Below average\n(0 – 60 %)", "Average\n(60 – 80 %)", "Above average\n(80 – 100 %)"],
    BAR_LEGEND: "Upward marker (below the bar)   =  Your score\nDownward marker (above the bar) =  Group average",
    BAR_INSTRUCTIONS: `Keep your score in the AVERAGE (white) zone or better: your correct
responses are scaled at the end and decide whether you qualify for the reward.
Solve the problems as quickly and accurately as possible.

Press SPACE to begin.`,

    FEEDBACK: { correct: "CORRECT", incorrect: "INCORRECT", too_slow: "Too Slow!" },

    END: `The task is complete. Thank you!

Press SPACE to continue.`,
  },

  // ── Images ────────────────────────────────────────────────────────────
  IMAGES: {
    INTRO: `You will now view a series of images.

Please pay attention to all the images shown.
Simply look at each image as it appears. This takes about {MIN} minutes.

{CHECK_SENTENCE}

{REST_SENTENCE}

Press SPACE to begin.`,
    // {REST_SENTENCE} above becomes one of these (CONFIG.REST.SHOW_FIXATION):
    REST_BLANK: `After the images, the screen will stay blank for about {REST_MIN} minute(s).
Please keep looking at the screen and relax.`,
    REST_FIXATION: `After the images, a cross ( + ) will appear in the middle of the screen
for about {REST_MIN} minute(s). Please keep looking at it and relax.`,
    LOADING: "Loading images… {DONE} / {TOTAL}\n\nPlease wait.",
    // {CHECK_SENTENCE} in INTRO: CHECK_ON if CONFIG.IMAGES.ATTENTION_CHECK.ENABLED, else CHECK_OFF.
    CHECK_ON: `Every now and then the pictures will pause to make sure you are paying attention.`,
    CHECK_OFF: `You do not need to press any keys.`,
    // The attention-check screen (two pictures side by side).
    CHECK_QUESTION: "Which of these two pictures did you just see?",
    CHECK_KEYS: "← LEFT for the left picture          → RIGHT for the right picture",
  },

  // ── Debrief (last page; HTML) ── EDIT ME ──────────────────────────────
  DEBRIEF_HTML: `
    <p>Thank you, you have finished the study.</p>
    <h3>What the study was about</h3>
    <p>We are studying how viewing a series of images after a brief
    stressor affects recovery. You saw the <strong>{CONDITION_LABEL}</strong> image set. The colour–word task
    measures attention: you did it before the stressor, after the stressor,
    and after the images, so we can see how attention changed at each step.
    The ratings track how stressed you felt along the way.</p>
    <h3>About the arithmetic task and the performance rule</h3>
    <p>The arithmetic task is a standard laboratory stressor (the Montreal
    Imaging Stress Task). It was <strong>deliberately made very hard</strong>:
    the time limit got shorter whenever you did well, so almost everyone ends
    up in the red zone. The "group average" marker was a fixed value, not real
    data from other people. <strong>Your score on it says nothing about your
    ability.</strong></p>
    <p>We also told you that your performance had to be in the average range to
    be selected, and that your scaled score decided whether you qualify for the
    reward. This was part of the stress manipulation and was <strong>not
    true</strong>: your data are used whatever your score, and your score does
    not change what you receive. <!-- EDIT ME: say exactly what everyone receives,
    and give it to everyone. -->Everyone who completes
    the study receives the full payment, including the reward mentioned in the
    arithmetic task. We are sorry for any stress this caused.</p>
    <p>Please do not tell other possible participants about the arithmetic
    task or the performance rule, as this would affect their results.</p>`,

  // Extra debrief paragraph for some conditions (optional; HTML).
  DEBRIEF_BY_CONDITION: {
    negative: `<p>The pictures in your set were chosen to be unpleasant. If they are
    still on your mind, it can help to take a short break, think about
    something you enjoy, or talk to someone. If you would like to talk to us,
    contact {CONTACT}.</p>`,
  },
};

# THCHI: Business analysis of an AI-assisted English vocabulary web app

Version 1.6, 31/12/2026. Modelled on MochiMochi. Related documents: [milestone 1 user stories](user-stories-milestone-1.md), [technical design](technical-design.md).

The product interface is in Vietnamese. Text in quotation marks that is Vietnamese is interface text and must be used as written.

**Status of each part**

| Part | Status |
|---|---|
| Learner features (3.2) | Agreed, based on the THCHI table |
| MVP scope: milestones 1–3 | Approved |
| Business rules and edge cases commented on in versions 1.0 and 1.1 | Updated from the comments |
| Admin, risks, remaining rules | Milestone 1 parts are approved. Parts for later milestones are proposals awaiting comments |
| Values marked (A) | Milestone 1: approved. Later milestones: still assumptions |

**(A)** marks an assumption that can change. These numbers do not come from MochiMochi, because no published source was found.

**Agreed**
- Commercial product. Premium lasts 1, 6 or 12 months, is paid online each time, and does not renew automatically.
- Two roles: Learner and Admin. Admins write the content themselves.
- Users must sign in to study. Guests can only see the introduction, course list and prices.
- Free users have limited courses and unlimited reviews.
- Learners can add words from outside the courses to their Notebook.
- AI video calls use a ready-made animated character and voice. No camera is needed.
- Free users get a little AI, Premium users get a lot. The weekly report is Premium only.
- The review schedule uses the FSRS algorithm. AI practice does not change levels.
- Each word answered correctly the first time earns 1 KN. AI practice earns 5 KN, once a day.
- Leaving or losing the connection mid-session means that session is not saved.
- Moving up or keeping a rank depends on each person's KN for the week. Silver needs 300 KN a week.

**Terms**

| Term | Vietnamese in the interface | Meaning |
|---|---|---|
| KN | Kinh nghiệm (KN) | Experience points |
| Notebook | Sổ tay | The learner's saved words |
| Active words / Hibernating words | "Từ ôn tập" / "Từ ngủ đông" | Words being reviewed / words paused |
| Wake | "Ôn lại" | Bring a hibernating word back to review |
| Streak shield | Bảo vệ chuỗi | Protects the streak on a missed day |
| Retry | Học lại | Asking missed words again at the end of a session |

## 1. Problem analysis

| Problem | Solution | Measured by |
|---|---|---|
| Words are forgotten soon after study | Spaced repetition, with reminders just before forgetting | Correct answer rate in reviews |
| Not knowing what to study today | The home page shows the number of due words and the next lesson | Return rate after 1, 7 and 30 days |
| Knowing a meaning but not being able to use the word | AI practice with scoring and corrections | Words used correctly with AI each week |
| Too much effort to note down words met elsewhere | Notebook and AI card fill | Number of self-added words |
| Giving up easily | Experience points (KN), streaks, ranks, challenges, Hub | Streak length, study days per week |
| Revenue must cover AI costs | Premium and AI limits | Free-to-Premium rate, AI cost per paying user |

**Core loop:** study a lesson → choose words to save to the Notebook → FSRS sets the review date → reminder → review → level changes → new date.

## 2. User groups

| Group | Description | Goal |
|---|---|---|
| Guest | Not signed in | Learn about the product, courses and prices |
| Free learner | Registered | Experience the whole core loop |
| Premium learner | Has an active plan | Study every lesson, practise more with AI, see the weekly report |
| Admin | Operations team | Manage content, users, community, revenue and AI costs |

Free and Premium are plan states of the same Learner role.

External systems: payment gateway, text-generating AI, speech recognition, pronunciation audio, email delivery, Google sign-in.

## 3. Features

### 3.1 Guests

- See the introduction, course list and prices (prices are built in milestone 3). Studying requires sign-in.
- Read the Hub without interacting.
- Register with email and an OTP, sign in with email or Google, recover a forgotten password.

### 3.2 Learners

| Feature group | Details | Free | Premium |
|---|---|---|---|
| Learn new words | Course → lesson → word card, listen and type, fill in the word, choose words to save to the Notebook | Free courses | Every lesson |
| Review | 8 question types (table below) | Unlimited sessions | Unlimited sessions |
| Notebook | Add, edit, delete and search words; filter by level; hibernate; "Ôn lại" to wake hibernating words | Yes | Yes |
| AI card fill (in the Notebook) | Suggests meaning, pronunciation and example; the learner checks, then saves | 10 a day (A) | 100 a day (A) |
| AI practice | Video calls, voice messages, choose-your-path stories, letter exchange. Scoring and corrections | Letters and stories: 1 a day each. Video calls and voice messages: 1 trial each (A) | All 4 kinds; daily limits set after costs are measured |
| Progress | Words by 5 levels, KN, streak | Yes | Yes |
| Weekly report | New words studied, words used correctly with AI, weakest skill | No | Yes |
| Weekly ranks | 7 ranks from Bronze to Diamond | Yes | Yes |
| Streak | Goal of 7, 14 or 30 days, streak shields | Yes | Yes |
| Achievements, challenges | Milestones from 10 to 1,000 words, challenges with rewards | Yes | Yes |
| THCHI Hub | Post, comment, react, report | Yes | Yes |
| Report a word error | Send a word's error for an Admin to fix | Yes | Yes |
| Reminders | Review notifications. Email every hour, once at 20:00, or off | Yes | Yes |
| Support | FAQ, send requests, see their status | Yes | Yes |
| Account | Register, sign in, change display name, delete account (recoverable for 14 days) | Yes | Yes |
| Premium plan | Buy a plan, see the expiry date and transaction history | Yes | Yes |

The "Premium plan" row is not in the original THCHI table. It was added because online payment was agreed.

**8 review question types**

| # | Type | Skill (A) | Word data needed |
|---|---|---|---|
| 1 | Listen and type the word | Listening, spelling | Audio |
| 2 | Choose the meaning of the underlined word | Understanding meaning | Example sentence, 3 wrong meanings |
| 3 | Fill in the word from a sentence | Context, spelling | Example sentence |
| 4 | Fill in the word from its meaning | Recall, spelling | Meaning |
| 5 | See the meaning, choose the audio | Listening | Audio, 3 wrong audio clips |
| 6 | Read a sentence with a gap, choose the audio | Listening, context | Example sentence, audio, 3 wrong audio clips |
| 7 | Listen, choose the meaning | Listening, understanding meaning | Audio, 3 wrong meanings |
| 8 | Choose the word for the gap | Context | Example sentence, 3 wrong words |

**4 kinds of AI practice** (how a use is counted is (A))

| Kind | What the learner does | One use is |
|---|---|---|
| Video call | Talks with a character in a situation | One call, up to 5 minutes |
| Voice message | Listens to a message and replies by voice | One message sent, up to 60 seconds |
| Choose-your-path story | Reads a story containing words being studied, then picks or writes what happens next | One story, up to 5 branches |
| Letter exchange | Writes a letter, receives a reply and corrections | One letter sent |

### 3.3 Admin

| Feature group | Details |
|---|---|
| Content | Manage courses, lessons and words; import Excel/CSV with images and audio; AI card fill; preview; publish, hide; label as Free/Premium |
| Word error reports | See reports grouped by word; fix, or reject with a reason |
| AI scenarios | Create characters, situations and levels for the 4 kinds of practice |
| AI control | Adjust limits, see cost by day, switch off individual features, see results reported as wrong |
| Challenges | Create challenges with dates, conditions and rewards |
| Ranks | Set the points to reach and to keep each rank (BR-22) |
| Achievements | Set milestones: add, change the word count and name, switch off (BR-23) |
| Hub | See reported posts; hide, restore, warn, block posting |
| Support | Answer requests, change status, manage the FAQ |
| Users | Search, lock, unlock, see plans, adjust Premium expiry with a reason |
| Transactions | View, filter, reconcile, record refunds |
| Statistics | New users, active users, revenue, conversion rate, AI cost |

## 4. Business rules

### Study and review sessions

| Term | Meaning |
|---|---|
| Study session | One lesson in a course. Complete when the learner confirms the list of words to save |
| Review session | Up to 20 due words (A). Complete when every question is answered |
| Retry | Missed words asked again at the end of the session, for practice only |

The review schedule, level, KN and streak are written only once, when the session is completed.

### Study and review
- **BR-01:** The unit to remember is *word + part of speech + meaning*. "book" (sách) and "book" (đặt chỗ) are two items.
- **BR-02:** Each learner has a single progress record for each item, even if the item is in several courses.
- **BR-03:** At the end of a lesson, show the word list with words answered **wrong** the first time already selected (retries do not count). Words answered correctly the first time are not preselected. The learner can select more or deselect. Only saved words go into the Notebook and the review schedule.
- **BR-04:** FSRS calculates the review date separately for each word and each person, set for when the chance of remembering falls to about 90%. Intervals run from 1 to 180 days (A).
- **BR-05:** A correct answer is recorded as FSRS "Good", a wrong one as "Again". Levels 1–5 are for display only and are derived from memory stability. One mistake can drop more than 1 level.
- **BR-06:** In a study session, each word's first-time result sets its initial schedule: "Good" when correct the first time in both listen-and-type and fill-in, "Again" when either is wrong. If listen-and-type is skipped, only fill-in counts. In a review session, the first answer updates the schedule and level. Retries have no effect in either session.
  - Example: listen-and-type correct, fill-in wrong → "Again", next review after 1 day.
- **BR-07:** Only due words update FSRS. Early review is extra practice and does not change the schedule or level.
- **BR-08:** The system only picks question types for which the word has enough data.
- **BR-09:** AI practice results do not change levels or the review schedule.

**5 levels (A)**, based on memory stability, meaning the number of days until the chance of remembering falls to 90%:

| Level 1 | Level 2 | Level 3 | Level 4 | Level 5 |
|---|---|---|---|---|
| Under 7 days | 7 to under 30 | 30 to under 90 | 90 to under 180 | 180 or more |

**Examples**, calculated with FSRS-6 default parameters, always reviewing on the due date:

| Case | Days to the next review | Level |
|---|---|---|
| Always correct | 2 → 11 → 46 → 163 → 180 | 1 → 2 → 3 → 4 → 5 |
| Wrong in the first study, correct afterwards | 1 → 2 → 6 → 17 → 44 | 1 → 1 → 1 → 2 → 3 |
| Correct 3 times, then wrong, then correct | 2 → 11 → 46 → wrong → 3 → 8 → 19 | 1 → 2 → 3 → wrong → 1 → 2 → 2 |

**Why FSRS:** a separate schedule for each word; it only needs right or wrong, so learners do not grade themselves; there is an open-source library, [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs), under the MIT licence; it can be tuned once there is data. FSRS-6 with default parameters is agreed; for why FSRS-7 is not used, see the [technical design](technical-design.md), section 5.2.

### Notebook and content
- **BR-10:** Hibernating words do not enter review sessions and get no reminders. When woken, a word keeps its level and old due date, and enters a review session only once due. If the due date passed while it was hibernating, it counts as due (A).
- **BR-11:** "Ôn lại" is the button that wakes hibernating words. Flow: Notebook → "Từ ngủ đông" group → select one or more words → press "Ôn lại" → the words return to the "Từ ôn tập" group, with a message giving the next review date.
- **BR-12:** Self-added words are private. Example: A adds "resilient", and only A sees it; the word does not enter any course or appear in B's Notebook.
- **BR-13:** Deleting a word from the Notebook stops its reviews. Adding it again starts from level 1.
- **BR-14:** Learners only see published content. A course card must have the English word, an example sentence, meaning, image and audio; pronunciation is recommended. If a required item is missing, it cannot be published.
  - Self-added words: word and meaning are required, part of speech is optional. AI suggests pronunciation and an example, audio is generated automatically, and the learner can upload an image.
  - A lesson is valid with at least 5 words. A course is valid with at least 3 lessons. Only valid content can be published.
- **BR-15:** A word someone has saved can only be hidden, not deleted.
  - Hide: 200 people have saved "fax". When an Admin hides it, new learners do not see it, and those 200 people keep reviewing as normal.
  - Edit: when an Admin corrects a wrong meaning, everyone sees the new meaning; levels and schedules stay the same.
- **BR-16:** Each person has at most one open report per word. When an Admin finishes with it, the reporter is notified.

### Experience, streaks, ranks
- **BR-17:** Each word correct the first time earns 1 KN, a wrong one earns 0, and retries do not count. A session's KN is the number of words correct the first time, added when the session is completed. This applies to both study and review sessions.
  - Example: a lesson has 10 words; 7 are correct straight away, 3 are wrong and then correct on retry → 7 KN.
  - A study session has two exercises, listen-and-type and fill-in. A word counts as correct only when it is correct the first time in both.
  - Repeating a completed lesson earns no KN. Each word earns review KN at most once a day.
- **BR-18:** AI practice earns 5 KN, once a day, so that Premium cannot buy rank.
- **BR-19:** The streak grows by 1 on a day with at least one completed lesson, review session or AI practice. Days follow Vietnam time.
- **BR-20:** Reaching a 7, 14 or 30-day goal gives 1 streak shield (A). Shields accumulate without limit. Each missed day automatically uses 1 shield; a protected day keeps the streak but does not add to it.
- **BR-21:** The ranking week runs from 00:00 Monday to the end of Sunday. New users start at Bronze.
- **BR-22:** At the end of the week the system assesses each person on their weekly KN, moving at most one rank a week. Reaching the next rank's points moves up, reaching the current rank's keep points stays, and anything lower moves down. There is no limit on people per rank. Weekly KN resets to 0 every Monday; total KN is kept.

| Rank | Weekly KN to reach | Weekly KN to keep (A) |
|---|---|---|
| Bronze (Đồng) | 0 (default) | 0 |
| Silver (Bạc) | 300 | 210 |
| Gold (Vàng) | 400 (A) | 280 |
| Platinum (Bạch kim) | 500 (A) | 350 |
| Emerald (Ngọc lục bảo) | 600 (A) | 420 |
| Ruby (Hồng ngọc) | 700 (A) | 490 |
| Diamond (Kim cương) | 800 (A) | 560 |

- Ranks are 100 KN apart. The points to keep a rank are 70% of the points to reach it.
- Example: someone at Gold moves up to Platinum with 520 KN, stays at Gold with 300 KN, and drops to Silver with 200 KN.
- Admins can change both values. Points to reach must increase with rank, and points to keep must not exceed that rank's points to reach. Changes apply from the following week (A) and are logged.

- **BR-23:** Achievement milestones are set by Admins, not hard-coded. Initial set: 10, 50, 100, 200, 500 and 1,000 saved words. Each milestone is earned once and is not taken back when words are deleted or an Admin changes milestones. When a new milestone is added, people who already have enough words receive it immediately (A).
- **BR-24:** Challenge rewards are KN or streak shields. Each challenge is rewarded once.

### Weekly report
- **BR-25:** Sent on Monday morning to people whose Premium is active at the time of sending.
- **BR-26:** The weakest skill is the one with the lowest correct rate, considering only skills with 10 or more questions (A). With too little data, show "Chưa đủ dữ liệu".

### Reminders
- **BR-27:** Learners choose one of three email modes. The default is once at 20:00 (A). In-app notifications are always on.
- **BR-28:** Hourly mode sends at the start of every hour from 07:00 to 21:00 (A). If words are due, it sends a review reminder; if none are due, it sends an invitation to study with rotating content, even if the learner has already studied that day.

Example: 5 words become due at 9:15 and 3 words at 14:40, and the learner has not reviewed.

| Mode | Emails received |
|---|---|
| Hourly | 07:00 to 09:00: invitation to study. 10:00 to 14:00: reminder for 5 words. 15:00 to 21:00: reminder for 8 words |
| Once | 20:00: reminder for 8 words. If all are reviewed, an invitation to study (A) |
| Off | None |

- **BR-29:** Every reminder email has a quick unsubscribe link that works without signing in.

### Plans and payment
- **BR-30:** Activate Premium only when the server receives a valid confirmation from the payment gateway: correct signature, order code and amount.
- **BR-31:** Each transaction adds time only once, even if the confirmation is sent several times.
- **BR-32:** Buying while a plan is active adds to its expiry date. If it has expired, time starts when payment succeeds.
- **BR-33:** An order keeps the price from when it was created and expires after 15 minutes (A).
- **BR-34:** When Premium ends, progress, the Notebook and the right to review saved words are kept. New lessons in Premium courses are locked, and AI limits return to Free.
- **BR-35:** Remind 7 days and 1 day before expiry (A).

### AI
- **BR-36:** AI card fill results are drafts. The user must confirm before they are saved.
- **BR-37:** Original AI card results are shared to cut costs. Example: A enters "resilient", AI creates the card, and the system stores the original. B enters the same word and receives that version at once, without another AI call. If A edits the meaning, B still receives the original.
- **BR-38:** A use is deducted only when AI returns a valid result. The server checks limits; daily limits reset at 00:00.
- **BR-39:** AI results carry an "AI tạo" label and a button to report errors.
- **BR-40:** The learner must consent before any recording. Recordings are deleted after processing; transcripts are kept for 30 days (A).
- **BR-41:** When cost reaches the warning threshold, alert Admins. When it reaches the ceiling, pause video calls and voice messages first, then stories and letters. Study and review always keep working.

### Hub, support, administration
- **BR-42:** Users must sign in to post, comment, react or report on the Hub. The first version supports text only (A).
- **BR-43:** A post reported by 3 different people is hidden until an Admin reviews it (A). Authors can edit and delete their own posts.
- **BR-44:** Support requests have 4 statuses: New (Mới), In progress (Đang xử lý), Answered (Đã trả lời), Closed (Đã đóng).
- **BR-45:** Display names may be duplicated, but must not contain banned words or impersonate an Admin.
- **BR-46:** Admin actions on plans, transactions, accounts, Hub posts and rank points must be logged: who, when, why.

### Guests and accounts
- **BR-47:** Users must sign in to study, review, use the Notebook, practise with AI and buy Premium.
- **BR-48, BR-49:** Removed in version 1.4, along with studying without an account.
- **BR-50:** Registering by email requires an OTP sent to that email. Password reset links expire after 15 minutes.
- **BR-51:** Deleting an account needs a confirmation screen listing the data that will be lost. The account waits 14 days for deletion; signing in during that time restores it intact, and after that it is deleted permanently.

## 5. Edge cases

### Study, review, Notebook
| Case | Handling |
|---|---|
| Long break, hundreds of words due | Split into sessions of 20 words (A), most overdue first, no level penalty |
| Wants to leave mid-session | Show a confirmation box: "Thoát sẽ mất kết quả phiên này". Confirming cancels the session, and next time it starts from the beginning |
| Connection lost mid-session | Show the screen "Oops, có lỗi kết nối internet". The current session is not saved |
| Tab closed or battery dies mid-session | Same as leaving: not saved |
| Connection lost while sending the final result | The session is complete, so keep the result on the device and resend automatically when back online (A). If it cannot be sent within 24 hours, tell the learner the result is lost |
| Two devices reviewing the same words | The session completed first counts; the later one is extra practice |
| Different upper/lower case, extra spaces, colour/color | Ignore case and spacing, accept variants declared by an Admin |
| Everything correct, so nothing is preselected | Show the word list and suggest choosing words to review |
| No word saved at the end of a lesson | The lesson is still completed; remind the learner there will be nothing to review |
| Self-adding a word already in the Notebook | Report the duplicate and open the existing item |
| Self-added word without an example or audio | Use only suitable question types (BR-08) |
| Device cannot play audio | The "Không nghe được lúc này" button switches to types that need no listening. In a study session, skip listen-and-type and count only fill-in (A) |
| Import file has invalid or duplicate rows | Report errors row by row; import only after the Admin confirms |
| Admin changes a Free course to Premium | People who have started the course can continue |

### Streaks, ranks
| Case | Handling |
|---|---|
| No words due today | Studying a new lesson, reviewing early or practising with AI all keep the streak |
| Changing the device clock to cheat | Only server time is used |
| Session starts at 23:55 and ends at 00:05 | Counts for the day it was completed |
| Two days missed, one shield left | The shield is used for the first day; the second day has none, so the streak goes to 0 |
| Two days missed, two or more shields | Use two shields, keep the streak |
| Equal rank points | Whoever reached that KN first is listed higher; moving up or down is not affected |
| A rank has fewer than 10 people | No exception; each person needs enough points under BR-22 |
| Repeating old lessons or early reviews to farm KN | Blocked by BR-17 |

### Plans and payment
| Case | Handling |
|---|---|
| Money taken but Premium not active | Show "Đang xử lý", query the gateway again automatically; if it takes too long, pass to an Admin for reconciliation |
| Money arrives after the order expires | Still activate if valid, and flag for reconciliation |
| Paid twice | Add both periods; the learner can ask for a refund |
| Refund | Subtract exactly the days from that transaction |
| Plan expires during a lesson or call | Let it finish, block from the next one |

### AI
| Case | Handling |
|---|---|
| AI fails, is slow or returns the wrong format | Show an error, do not deduct a use, allow a retry or manual entry |
| A word that does not exist ("asdfgh") | Say it is not recognised; do not invent a meaning |
| A word with several meanings | Offer the common meanings to choose from |
| Microphone permission refused | Explain how to turn it on, suggest stories or letters |
| Noise or misrecognised speech | Let the learner see the transcript and speak again before scoring |
| Call dropped | Under 30 seconds, no use is deducted (A); from 30 seconds, summarise what was said |
| No words in the Notebook yet | AI uses basic words for the level the learner chooses |
| Off-topic, harmful, or trying to control the AI | The AI stays in role and refuses; if repeated, end the session |
| Learner mentions self-harm | Stop the role play and show suitable help information |
| Many accounts created for free uses | OTP verification required, limits by IP |

### Hub and accounts
| Case | Handling |
|---|---|
| Groups reporting someone's post to get it hidden | An Admin restores it; an approved post is not auto-hidden again |
| Posting phone numbers or advertising | Automatic filtering and approval queue |
| Registered by email, then signs in with Google at the same address | Goes to the same account |
| Deleting an account with active Premium | The confirmation screen states the time that will be lost. If restored within 14 days, the plan remains and its expiry date is unchanged (A) |
| Data after permanent deletion | Delete study data, show Hub posts as "Người dùng đã xóa", keep transactions as accounting rules require |
| Someone else uses a signed-in device to delete the account | Email the account owner; recoverable for 14 days |

## 6. MVP scope

The Learner feature table is too broad for a single launch. **Approved: the MVP is milestones 1–3, with milestones 4–5 right after.** The first three milestones are enough to sell: Premium courses, AI writing and the weekly report.

| Milestone | Content | Part of |
|---|---|---|
| 1. Study and review | Accounts, courses/lessons/words, import, 8 question types, 5 levels, Notebook, KN, streaks, reminders, word error reports | MVP |
| 2. AI writing | AI card fill, letter exchange, choose-your-path stories, limits, cost tracking | MVP |
| 3. Business | Free/Premium, one payment gateway, reconciliation, weekly report, support, statistics | MVP |
| 4. AI voice | Voice messages first, video calls later | After MVP |
| 5. Community, motivation | Achievements, challenges, weekly ranks, Hub | After MVP |

**Why milestones 4 and 5 are postponed**
- Voice is expensive and the hardest to do well. Milestone 2 provides real figures for setting limits.
- Ranks and the Hub need many users. Launching them while the site is quiet would backfire, and the Hub needs a moderator.

**Content at launch (A):** 3 courses, about 1,000 words, at least 1 complete Free course.

**Not planned yet:** mobile app, Teacher/Editor/Parent roles, automatic renewal, discount codes, browser extension, offline study.

**General requirements:** Vietnamese interface that works well on phones; review answers graded in under 1 second; no card details stored; learners' names or emails are not sent to AI services.

## 7. Risks and decisions needed

### Risks
| Risk | Mitigation |
|---|---|
| AI costs exceed revenue | Limits, a cost ceiling, measurement in milestone 2 before setting prices |
| Copyright | Use the method as reference only; do not copy MochiMochi's content, name, mascot or interface. Card images must be licensed for use. The orange character will be redesigned |
| Personal data, voice, children | Have a legal professional check before recording voices and taking payments |
| AI teaches something wrong | AI label, error report button, Admin approval of course content |
| Hourly mode sends 15 emails a day, even after reviews are done; it can easily be marked as spam and damage OTP email too | Default 20:00, quick unsubscribe link, send OTPs and reminders from two different addresses, track the unsubscribe rate, have marketing email rules checked |
| Bad content on the Hub | Reports, auto-hide, a moderator |
| Learners who answer well save few words and may run short of words to review (BR-03) | A "Chọn tất cả" button; track words saved per lesson |
| Learners leave after a mistake and redo the lesson for full KN | Risk accepted |
| Creating images for about 1,000 words takes effort | Settle the image source early, before writing content |

### Decisions needed from the owner
| Question | Needed before |
|---|---|
| Main audience: school students, working people, or TOEIC/IELTS candidates? | Writing content |
| Image source for cards: bought, free with a licence, or self-made? | Writing content |
| Monthly AI budget? | Milestone 2 |
| Plan prices and refund policy? | Milestone 3 |
| Is there a legal entity to sign with a payment gateway? | Milestone 3; start early |
| Who moderates the Hub? | Milestone 5 |

## 8. Business test scenarios

| # | Scenario | Rules applied |
|---|---|---|
| 1 | Register → study a 10-word lesson, 7 correct straight away → receive 7 KN, 3 wrong words preselected → save → reminder the next day → one word wrong in review → that word is at level 1, due again after 1 day | BR-03 to 06, 17, 27 |
| 2 | A Free user adds "resilient" with AI → edits the meaning → saves → writes a letter with the word → no letter uses left that day | BR-12, 36 to 38 |
| 3 | Buy Premium → confirmation sent twice → time added once → expires → old words can still be reviewed | BR-30 to 34 |
| 4 | Import with an invalid row → fix → publish → hide a word someone has saved → that person can still review it | BR-14, 15 |
| 5 | A Free user tries a video call → dropped at 20 seconds → no use lost → call again | BR-38, 40 |
| 6 | A Hub post is reported by 3 people → hidden → restored by an Admin, with a log entry | BR-43, 46 |
| 7 | Hibernate a level 3 word → press "Ôn lại" before its due date → still level 3, enters a review session only when due | BR-10, 11 |
| 8 | Halfway through a lesson → leave and confirm → no KN, no words saved → start again from the beginning | BR-03, 17 |
| 9 | Gold with 520 KN → up to Platinum → 300 KN the following week → down to Gold | BR-22 |
| 10 | A guest presses study on a lesson → registers, enters the OTP → goes straight to that lesson | BR-47, 50 |
| 11 | Delete the account → sign in on day 10 → all data is there. Another time, day 15 → the account no longer exists | BR-51 |

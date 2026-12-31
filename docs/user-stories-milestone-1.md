# THCHI: Milestone 1 user stories, Study and review

Version 1.4, 31/12/2026. Based on [business analysis 1.6](business-analysis.md). Technical design: [technical-design.md](technical-design.md). BR codes refer to the business analysis, which also explains the terms used here.

All milestone 1 assumptions, including the items marked (A) in the business analysis, are approved. Vietnamese text in quotation marks is interface text and must be used as written.

## 1. Scope

**Outcome of milestone 1:** Admins can put courses online; learners study lessons, save words, get reminders and review on schedule.

| In milestone 1 | Not yet, in later milestones |
|---|---|
| Accounts, courses/lessons/words, import | AI card fill, letters, stories (milestone 2) |
| Study sessions, review sessions with 8 question types, FSRS | Buying Premium, weekly report, support (milestone 3) |
| Notebook with manual entry, hibernation | Voice messages, video calls (milestone 4) |
| KN, streaks, streak shields | Ranks, achievements, challenges, Hub (milestone 5) |
| Reminders, word error reports | |

- Courses labelled Premium appear locked with the text "Sắp ra mắt" and cannot be studied yet.
- KN is recorded by day from milestone 1, so that milestone 5 can calculate weekly KN.

**Priority:** *Must* means milestone 1 cannot launch without it. *Should* means it can be done last.

## 2. Accounts

A **guest** is someone who is not signed in. Guests can only see the introduction, course list and prices (prices are built in milestone 3). To study, review or use the Notebook, they must sign in.

### US-101: Register with email and an OTP (Must)
As a guest, I want to create an account so that I can start studying and save my progress.
- Entering an email, a password of at least 8 characters and a display name makes the system email an OTP and open the code entry screen.
- Entering the right code creates the account, already verified, and signs in automatically. If the guest had pressed study on a lesson, go straight to that lesson.
- The code has 6 digits, expires after 5 minutes and works once. It can be resent after 60 seconds; the old code stops working.
- After 5 wrong entries the code is cancelled and a new one must be sent.
- If the OTP step is abandoned, no account exists and studying is not possible; the same email can register again at any time.
- If the email already has an account, suggest signing in.

### US-102: Sign in and forgotten password (Must)
As a learner, I want to sign back in so that I can continue studying.
- Sign in with email or Google. Google needs no OTP.
- If Google matches an email that already has an account, go to that same account.
- Wrong details show the general message "Email hoặc mật khẩu không đúng".
- 5 wrong attempts in a row lock sign-in for 15 minutes.
- Password reset links work once and expire after 15 minutes.

### US-103: Change name and delete account (Must)
As a learner, I want to manage my account.
- Display names may be duplicated, but must not contain banned words or impersonate an Admin (BR-45).
- Pressing delete account shows a confirmation screen listing the data that will be lost: Notebook, progress, KN, rank, streak, remaining Premium time. The password does not need to be entered again.
- Confirming signs out every device, stops reminder emails and moves the account to "Chờ xóa" for 14 days.
- Send an email with the permanent deletion date and how to restore the account.
- Signing in within 14 days reactivates the account with all data intact. Registering again with that email also restores the old account once the OTP is entered correctly.
- After 14 days without signing in, the account is deleted permanently and cannot be restored.
- Days spent waiting for deletion still count as missed days for the streak.

*US-104 (studying as a guest) and US-105 (syncing guest data) were removed in version 1.2.*

## 3. Admin: content

### US-201: Manage courses and lessons (Must)
As an Admin, I want to create courses and lessons so that vocabulary is organised.
- Create, edit and reorder courses and lessons; label courses Free or Premium.
- New courses and lessons are Drafts, which learners cannot see.
- A lesson is valid with at least 5 words that have all required items. A course is valid with at least 3 valid lessons. If not valid, it cannot be published, and what is missing is stated clearly.
- Non-Admins cannot enter the admin pages, even with the link.

### US-202: Manage words (Must)
As an Admin, I want to write complete word cards so that learners understand and remember words.
- A card has the word, part of speech, meaning, example sentence, image, audio, pronunciation and accepted variants.
- Audio is uploaded or generated automatically, and can be played before saving.
- If an item required by BR-14 is missing, the card can be saved as a draft but not published, and the missing item is named.
- The example sentence must contain the word or a form of it declared by the Admin, so that a gap sentence can be made.
- If word, part of speech and meaning all match an existing item, warn and offer to reuse it (BR-01, 02).
- The card can be previewed as learners see it.

### US-203: Import words (Must)
As an Admin, I want to enter many words at once to save effort.
- A template file can be downloaded. Excel or CSV is accepted, with a ZIP file of images and audio.
- Before importing, show the number of valid, invalid and duplicate rows; each error gives the row number and reason.
- Nothing is written until the Admin confirms.
- The Admin can import only the valid rows or cancel.
- Imported words are Drafts.

### US-204: Hide and edit published content (Must)
As an Admin, I want to edit content without damaging learners' progress.
- A word someone has saved has no delete button, only a hide button.
- A hidden word no longer appears in the lesson for new learners; people who saved it can still review it.
- If hiding leaves a lesson with fewer than 5 words, warn the Admin but still allow it, so that a wrong word can be removed at once; the lesson stays open.
- When a meaning is edited, everyone sees the new meaning; levels and review dates do not change.
- A session in progress uses the content from when it started.

### US-205: Handle word error reports (Should)
As an Admin, I want to see reported errors so that I can fix content.
- Reports are grouped by word, with the most reported words first.
- Close a report with "Đã sửa" or "Từ chối" and a reason; the reporter gets an in-app notification.

## 4. Learning new words

### US-301: Choose a course and lesson (Must)
As a guest or learner, I want to see courses and progress so that I know what to study next.
- Guests can see the course list. Pressing study goes to sign-in or registration, then to the chosen lesson.
- Each course shows completed lessons out of total lessons.
- The home page shows the number of due words, the next lesson and the total number of words in the Notebook (including hibernating words).

### US-302: Study a lesson (Must)
As a learner, I want to see a card and then do exercises so that I remember new words.
- Each word goes through 3 steps: view the flashcard → listen and type → fill in the word. When a word is finished, move to the next.
- After all words, retry the steps that were wrong, then go to the save list and results.
- A wrong answer shows the correct one and moves on; that step is asked again in the retry part.
- Grade each answer in under 1 second and show the correct answer.
- Ignore upper/lower case and extra spaces; accept declared variants.
- Words missed in an exercise are asked again until correct.
- Pressing "Không nghe được lúc này" skips the listen-and-type step, and the word is judged on fill-in only.

**Progress bar**

![Sample progress bar](images/thanh-tien-trinh.png)

- Grey bar, completed part in golden orange, with an orange character at the front of the completed part. The word count is not shown. The image above is only a reference; the character will be redesigned.
- The bar is divided equally by the total number of steps, which is the number of words × 3. Each completed step moves it one notch.

| Step | The bar moves when |
|---|---|
| View the flashcard | "Tiếp tục" is pressed |
| Listen and type | The answer is correct |
| Fill in the word | The answer is correct |

- After a wrong answer the bar stays still and does not go back. When it is answered correctly in the retry part, the bar makes up that notch.
- If the listening step is skipped because audio cannot be heard, the bar still moves.
- The bar is full when every word has finished all 3 steps, before the screen for choosing words to save.

*Example:* a 10-word lesson has 30 notches. If the first word's card is viewed, listening is correct and fill-in is wrong, the bar is at 2/30. A correct fill-in during retry adds 1 notch.

### US-303: Choose words to save (Must)
As a learner, I want to choose which words go into my Notebook so that I only review the ones I need.
- The list shows every word in the lesson. Words wrong the first time are preselected; words correct the first time are not.
- There are "Chọn tất cả" and "Bỏ chọn tất cả" buttons.
- If everything was correct, suggest choosing words to review.
- Choosing no words still completes the lesson, after a reminder that there will be nothing to review.
- Words already in the Notebook are marked "Đã lưu" and keep their schedule.
- FSRS sets the review date of newly saved words from the first-time result: correct in both listen-and-type and fill-in is "Good", wrong in either is "Again" (BR-06).

*Example:* a 10-word lesson with 3 words wrong. Those three are preselected. The learner selects 1 more and confirms: the Notebook grows by 4 words and KN by 7.

### US-304: Lesson results (Must)
As a learner, I want to see results so that I know how I did.
- Show the number of words correct the first time, KN earned, words saved and the streak.
- A word earns 1 KN only when correct the first time in both listen-and-type and fill-in.
- When repeating a completed lesson, state "Bài đã học, không cộng KN".

### US-305: Leave or lose the connection mid-session (Must)
As a learner, I want a warning before I lose results. Applies to both study and review sessions.
- Pressing leave shows the box "Thoát sẽ mất kết quả phiên này" with two buttons, "Học tiếp" and "Thoát".
- "Học tiếp" returns to the same question.
- "Thoát" or closing the tab writes nothing: no KN, no saved words, no schedule change, no streak.
- Losing the connection shows "Oops, có lỗi kết nối internet" and cancels the session. Once back online, press to start again from the beginning.
- If the connection is lost while sending the final result, keep the result on the device, resend it automatically and write it only once. If it cannot be sent within 24 hours, tell the learner the result is lost.

## 5. Review

### US-401: Start a review session (Must)
As a learner, I want to review due words so that I do not forget them.
- A session has up to 20 due words, most overdue first.
- Hibernating words are not included.
- If words are still due after the session, invite the learner to continue; the number of sessions is not limited.
- If no words are due, show the time of the next review and an "Ôn sớm" button. This button stays hidden until US-405 is done.

### US-402: Answer 8 question types (Must)
As a learner, I want several question types so that I remember words in different ways.
- Each word gets one question, plus a retry if wrong.
- The type is chosen at random from those with enough data, avoiding the type last used for that word.
- Multiple-choice types have 4 options and one correct answer. Wrong options favour the same part of speech and must not share the correct answer's meaning.
- After pressing "Không nghe được lúc này", the remaining questions use no listening types.

| Type | The learner sees | The learner does |
|---|---|---|
| 1. Listen and type the word | A play button | Types the word |
| 2. Choose the meaning of the underlined word | A sentence with an underlined word | Chooses a meaning |
| 3. Fill in the word from a sentence | A sentence with a gap | Types the word |
| 4. Fill in the word from its meaning | The Vietnamese meaning | Types the word |
| 5. See the meaning, choose the audio | The Vietnamese meaning | Chooses 1 of 4 audio clips |
| 6. Read a sentence with a gap, choose the audio | A sentence with a gap | Chooses 1 of 4 audio clips |
| 7. Listen, choose the meaning | A play button | Chooses a meaning |
| 8. Choose the word for the gap | A sentence with a gap | Chooses a word |

### US-403: Update the schedule and level (Must)
As a learner, I want a schedule that follows my memory so that I review just enough.
- When a session is completed, the first answer for each word updates FSRS; retries do not.
- The next review is 1 to 180 days away.
- Results show which words moved up, stayed or dropped a level, and the next review.
- Two devices reviewing the same word: the session completed first counts; the later one changes no schedule and adds no KN for that word.

*Test examples with default FSRS-6, always reviewing on time:*

| Answers | Intervals in days | Final level |
|---|---|---|
| Correct, correct, correct | 2, 11, 46 | 3 |
| Correct, correct, correct, wrong | 2, 11, 46, 3 | 1 |
| Wrong, correct, correct | 1, 2, 6 | 1 |

### US-404: Review session KN (Must)
As a learner, I want to earn KN so that I am motivated to review.
- Each word correct the first time earns 1 KN, added when the session is completed.
- Each word earns review KN at most once a day, in Vietnam time.

### US-405: Early review (Should)
As a learner, I want extra practice when no words are due.
- It does not change the schedule or level.
- It counts for the streak, and for KN within the limit in US-404.

## 6. Notebook

### US-501: View, search and filter (Must)
As a learner, I want to find saved words so that I can look at them again.
- The Notebook has two groups: **"Từ ôn tập"** (active words) and **"Từ ngủ đông"** (hibernating words), each showing its word count.
- Pressing a group shows its words.
- Within a group, words can be filtered by level 1–5 and searched by word or meaning, ignoring case. Both can be used together.
- Each word shows its meaning, level, play button and next review. Hibernating words show "Đang ngủ đông" in place of the review time.

### US-502: Add, edit and delete my own words (Must)
As a learner, I want to save words I meet elsewhere so that I can review them with the others.
- Word and meaning are required. Part of speech, pronunciation, example and image are optional.
- Audio is generated automatically. If that fails, the word is still saved and generation is retried later.
- If the word is already in the Notebook, report the duplicate and open that item. With a different meaning, a new item can be added.
- Self-added words start at level 1, with the first review after 1 day. Adding a word earns no KN.
- Self-added words can be edited; course words are view only.
- Deleting needs confirmation, with a note that adding the word again starts from level 1.
- Other learners cannot see self-added words, even with the link.

### US-503: Hibernate and "Ôn lại" (Must)
As a learner, I want to pause words I know well and bring them back when needed.
- Select one or more words to hibernate; they leave the review schedule and get no reminders.
- In the "Từ ngủ đông" group, selecting words and pressing "Ôn lại" returns them to "Từ ôn tập" with their level and old due date.
- If the due date has not come, show the review date; if it has passed, the word enters the next review session.

### US-504: Report a word error (Should)
As a learner, I want to report word errors so that content is more accurate.
- Report from a card, question or the Notebook; choose the error type and add a note.
- Each learner has only one open report per word. Self-added words have no report button.

## 7. Progress and streaks

### US-601: See progress (Must)
As a learner, I want to see my improvement so that I keep studying.
- Show the number of words at each of the 5 levels, total KN, this week's KN and the streak.
- Hibernating words are counted separately.

### US-602: Streak and goal (Must)
As a learner, I want to keep a streak so that I build a habit.
- Completing at least one study session, review session or early review adds 1 to the streak, at most once a day.
- A session that starts at 23:55 and ends at 00:05 counts for the day it was completed. Only server time is used.
- Choose a goal of 7, 14 or 30 days. Goal progress counts from the day it is chosen; once reached, choose a new goal.

### US-603: Streak shields (Must)
As a learner, I want to keep my streak when I miss a day.
- Reaching a goal gives 1 shield. There is no limit on shields.

| Streak | Shields | Days missed | Result |
|---|---|---|---|
| 10 | 1 | 1 | Streak 10, 0 shields left |
| 10 | 1 | 2 | Streak 0, 0 shields left |
| 10 | 3 | 2 | Streak 10, 1 shield left |
| 10 | 0 | 1 | Streak 0 |

- On returning, the learner is told how many shields were used.

## 8. Reminders

### US-701: Choose a reminder mode (Must)
As a learner, I want to choose how I am reminded so that I am not disturbed.
- Choose hourly, once at 20:00, or off. The default is 20:00.
- A change takes effect from the next send.

### US-702: Receive review reminders (Must)
As a learner, I want regular reminders to study so that I do not miss due words.
- The web app always shows the number of due words, even when email is off.
- Hourly: send at the start of every hour from 07:00 to 21:00.
- Once: send at 20:00.
- If words are due, send a review reminder. If none are due, send an invitation to study, even if the learner has already studied that day. This also applies to the 20:00 mode.
- Hibernating words do not count as due.
- Review reminders show the number of due words and an "Ôn ngay" button. Invitations have a "Vào học" button.
- Every email has a link to turn off reminders that works without signing in.
- Invitations are picked at random from the templates, never the same one as the previous send. The initial set has at least 10 templates.

**Sample invitation emails**, in Vietnamese because they are sent to learners as written:

| Subject | Main content |
|---|---|
| Hãy vào học cùng THCHI nhé! | Chỉ cần vài phút để học thêm một bài mới |
| Hôm nay bạn học từ gì? | Bài tiếp theo của bạn: {tên bài} |
| Giữ chuỗi {số ngày} ngày nào! | Hoàn thành một bài hôm nay để giữ chuỗi. (Use only if the learner has not studied today) |
| Bạn đã ôn xong hết từ rồi! | Sẵn sàng học thêm từ mới chưa? (Use only if the learner has reviewed today) |
| Sổ tay của bạn có {số từ} từ | Thêm vài từ nữa để vốn từ dày hơn nhé |

Placeholders: {tên bài} is the lesson name, {số ngày} the number of days, {số từ} the number of words.

## 9. General requirements

- Works well on screens from 360 px wide; Vietnamese interface.
- Exercises can be done with the keyboard; images have alternative text that does not reveal the answer.
- The server decides KN, levels, streaks and access rights; browser data is not trusted.
- Sending the same session result again does not add KN twice.

## 10. Proposed order of work

| Step | Stories | What can be tried |
|---|---|---|
| 1 | US-101, 102, 201, 202 | Register, sign in; Admin writes and publishes a course |
| 2 | US-301 to 305, the streak increase part of US-602 | Study a full lesson |
| 3 | US-401 to 404, 501 | The full loop of study, save and review |
| 4 | US-502, 503, 601, 603, the goal part of US-602 | Personal Notebook, goals and streak shields |
| 5 | US-701, 702, 203, 204, 103 | Enough to invite trial users |
| 6 | US-205, 405, 504 | The "Should" items |

## 11. Assumptions awaiting approval

None.

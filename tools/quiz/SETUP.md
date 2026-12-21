# Online quizzes: one-time setup and everyday use

The quiz page is `https://sinuvasan.com/teaching/quiz/`. It works with two things
you own in your Google account:

- a **private Google Sheet**: quizzes, questions with the answer key, students'
  attempts and marks. Never share this sheet.
- a small **Apps Script** attached to that sheet (`tools/quiz/Code.gs`). It
  checks each student's Google sign-in, sends out the questions without answers,
  marks the answers and writes everything into the sheet.

Setup takes about 20 minutes, once. Use the same Google account for every step.
Your university (faculty) Google account is the best choice, because the student
data then stays inside the university's Google Workspace. A personal account
also works.

---

## Part A · The sheet and the script (about 10 minutes)

1. Go to <https://sheets.google.com>, create a **Blank spreadsheet** and name it
   `Quiz – private`. Do not share it.
2. **File → Settings → Time zone:** choose `(GMT+05:30) India Standard Time`,
   then **Save settings**. (Quiz opening and closing times use this time zone.)
3. **Extensions → Apps Script.** A code editor opens.
4. Delete the few lines already there. Open
   <https://github.com/sinuvasan/sinuvasan.github.io/blob/main/tools/quiz/Code.gs>,
   click the **Copy raw file** button, and paste everything into the editor.
5. Click the **Save** (disk) icon. Rename the project (top left) to `Quiz`.
6. Go back to the sheet tab and **reload** it. A new menu **Quiz** appears.
7. Click **Quiz → Set up sheets (first time)**. Google asks for permission:
   **Continue** → choose your account → *"Google hasn't verified this app"* →
   **Advanced** → **Go to Quiz (unsafe)** → **Allow**. This warning appears
   because you wrote the script yourself; it is your own code, running in your
   own account.
8. The sheet now has the tabs **Quizzes**, **Questions**, **Sessions** and
   **Responses**, and a sample quiz `DEMO1`.

## Part B · Google sign-in for the website (about 10 minutes)

1. Go to <https://console.cloud.google.com> (same Google account). Accept the
   terms if asked. At the top, **Select a project → New project**, name it
   `sinuvasan-quiz`, **Create**, and make sure it is selected.
2. Menu ☰ → **APIs & Services → OAuth consent screen** (it may be called
   **Google Auth Platform**). Click **Get started**:
   - App name: `Sinuvasan quizzes`; user support email: your email
   - Audience: **External**
   - Contact email: your email → agree → **Create**
3. **Audience → Publish app → Confirm.** The status becomes *In production*.
   The quiz only asks for name and email, so Google does not need to review it.
4. **Clients → Create client:**
   - Application type: **Web application**, name: `quiz website`
   - **Authorized JavaScript origins → Add URI:** `https://sinuvasan.com`
   - Add a second one for testing on your computer: `http://localhost:8123`
   - **Create.** Copy the **Client ID** (it ends in `.apps.googleusercontent.com`).

## Part C · Connect the pieces (about 5 minutes)

1. In the Apps Script editor: ⚙ **Project Settings → Script properties → Add
   script property**:
   - `CLIENT_ID` = the Client ID from Part B
   - for testing with your own account: `TEST_EMAILS` = your Gmail address
   - **Save script properties**
2. **Deploy → New deployment →** ⚙ (select type) **Web app**:
   - Description: `quiz`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - **Deploy**, allow access if asked, and copy the **Web app URL** (it ends in `/exec`).
3. Put the two values in `teaching/quiz/config.js` (`clientId` and `scriptUrl`),
   or send them to Claude to do it. Both values are safe to publish: every
   request still needs a verified university sign-in, and the answers stay in
   your sheet. Commit and push.
4. **Test it yourself:** in the **Quizzes** tab, tick **active** for `DEMO1` and
   set `opens` to a time in the past and `closes` to a time in the future. Open
   <https://sinuvasan.com/teaching/quiz/>, sign in with the Gmail you put in
   `TEST_EMAILS`, take the quiz, and check the **Responses** tab.
5. When everything works, delete the `TEST_EMAILS` property and the `DEMO1` rows.

---

## Everyday use

### Writing a quiz

**Quizzes tab:** one row per quiz.

| column | example | meaning |
|---|---|---|
| quiz_id | `M3Q1` | short code, no spaces |
| title | `Module 3 quiz` | shown to students |
| course | `MAT1002` | shown to students |
| opens / closes | `12 Jan 2027, 10:00` | the window in which students may start |
| duration_min | `20` | minutes each student gets from pressing Start |
| active | ☑ | tick to show the quiz on the website |
| release_results | ☐ | tick when students may see their score |

**Questions tab:** one row per question.

| column | example | meaning |
|---|---|---|
| quiz_id | `M3Q1` | must match the Quizzes tab |
| qno | `1` | question number within the quiz (1, 2, 3, …) |
| question | `The eigenvalues of \(\begin{pmatrix}2&0\\0&5\end{pmatrix}\) are` | text; write maths between `\(` and `\)` as in LaTeX |
| A … E | `\(2, 5\)` | options; leave unused ones empty |
| answer | `B` or `A,C` | the correct option(s); two or more letters make it a multiple-answer question |
| marks | `1` | marks for the question |

- Marking is **all or nothing**: a question scores only if the student picks
  exactly the correct options.
- Every student gets the questions and the options in a different order.
  Option letters are relabelled on screen, so do not write options such as
  "both (A) and (B)".
- Questions marked as multiple-answer show *"one or more correct"* to students.

### During the quiz

- Students sign in with their `@vitapstudent.ac.in` account and confirm their
  register number (it is read from their email when possible).
- Each student has one attempt. The timer keeps running if they reload or close
  the page, and the quiz submits itself when the time ends.
- Leave **active** ticked until a few minutes after `closes`, so that late
  automatic submissions still arrive.
- The **Responses** tab fills in as students submit. `late` = TRUE means it
  arrived after that student's deadline (more than 90 seconds late);
  `tab_switches` counts how often the student left the quiz page.

### After the quiz

1. **Quiz → Rebuild marks table.** The **Marks** tab lists every student
   (register number, name, email) with one column per quiz and a total. Late
   submissions are shaded orange; you decide whether to accept them.
2. To export: **File → Download → Microsoft Excel** (or CSV).
3. To let students see their score: tick **release_results** for that quiz.
   Students see their total on the quiz page; they never see the answer key.

### If you change Code.gs later

Paste the new code, save, then **Deploy → Manage deployments → ✎ Edit →
Version: New version → Deploy**. The web app URL stays the same, so the website
needs no change.

### Good to know

- **Class size:** Google's free script service handles a class of about 70
  comfortably. Automatic submissions are spread over a few seconds and retried.
  For a large class, run a short practice quiz first.
- **Privacy:** student data lives only in your sheet. Nothing is stored in the
  website's code on GitHub.
- **A student has a problem:** look them up in **Sessions** (start time and
  deadline) and **Responses**. To give someone a second attempt, delete their
  rows in both tabs.

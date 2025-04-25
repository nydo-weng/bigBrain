## UI/UX Enhancements

This file documents the deliberate UI/UX design efforts made throughout the BigBrain frontend application. The application demonstrates best practices in accessibility, responsive layout, intuitive flow, and thoughtful user interactions.

### 1. Consistent Visual Styling with Bootstrap 

- Used React Bootstrap components (`Card`, `Button`, `Modal`, `ListGroup`, etc.) across the entire app. 
- Ensures consistent padding, alignment, button color, and spacing. 

### 2. Seamless Navigation Without Page Reloads 

- Fully implemented as a SPA using React Router. 
- No full-page reloads, all views transition smoothly and instantly. 

### 3. Real-Time Game Interactions 

- Polling mechanisms for question status and session updates. 
- Countdown timers update live. 
- Player sees correct answer and results immediately after timeout. 

### 4. Responsive Layouts & Adaptive UI 

- Cards and forms scale well across screen sizes. 
- Media (video, image) maintains correct ratio using `ratio-16x9`.

### 5. Clear Feedback on User Actions 

- Action buttons like `Copy`, `Save`, `Start`, and `Submit` give immediate visual feedback. 
- Toast and modal feedback ensures clarity (e.g., "✅ Copied to clipboard"). 

### 6. Lobby Room Experience 

- Players who join early see a welcoming screen with programming jokes. 
- Improves perceived performance and reduces anxiety. 

### 7. Route Guards for Authentication 

- Routes like `/dashboard` are protected with RequireAuthed.
- Authenticated users are redirected from `/login` or `/register` using RedirectIfAuthed.

### 8. Data Visualization 

- Used Recharts to display results breakdown with bar and line charts. 
- Shows average time and correctness per question. 


## Description of each page

### 1. Clean & Guided Join Flow

- `JoinSession` screen is centered, minimalist, and task-focused. 
- CTA button clearly labeled; backup login/register links provided. 

![alt text](images/JoinSession.png)


### 2. Visual Game Management on Dashboard 

- Game cards display game name, questions, duration, and thumbnail. 
- Clear buttons for `Edit`, `Delete`, `Start`, and `Past Sessions`.
- A search bar allows filtering. 
- A "Multi-Select" mode enables batch deletion of games, improving productivity. 

![alt text](images/Dashboard.png)

### 3. User-Friendly Game Editing Interface 

- Fields for `Game Name`, `Thumbnail`, and list of questions. 
- Buttons to upload/export game. 
- Add/Delete questions with consistent behavior. 

![alt text](images/EditGame.png)

### 4. Dynamic & Flexible Question Editor 

- Dropdown to change question type. 
- Optional fields for video/image. 
- Interactive answer list: `add`, `remove`, `mark correct`. 

![alt text](images/EditQuestion.png)

### 5. Session Start Modal with Shareable Link 

- Modal appears after `Start` is clicked. 
- Displays session ID and pre-filled join URL. 
- Copy-to-clipboard button provided. 

![alt text](images/StartSession.png)

### 6. Live Player Lobby with Real-Time Updates 

- Host can see players joining in real time. 
- Clear display and styling for `Players` section. 
- No need to refresh; updates auto-fetched. 

![alt text](images/AdminLobby.png)

### 7. Delightful Lobby Experience While Waiting 

- Shows dynamic programming jokes before game starts. 
- Enhances waiting period with humor and delight. 
- Includes manual `Change Joke` button to interact while idle. 

![alt text](images/PlayerLobby.png)

### 8. Accessible, Interactive Play Experience with Multimedia 

- Each question is labeled with its index (e.g., "Question 1 of 3") and has a live countdown. 
- Question types are labeled clearly using badges (e.g., Type: `multiple`, Type: `judgement`). 
- Player interface supports: 
  - YouTube embeds 
  - Static images 
  - Dynamic single/multiple/judgement answers 
- At the end of time the player will see the answer.
- Real-time submission and automatic disable of options when time runs out. 
- Admin sees questions and answers in sync with control buttons (`Next`, `End`). 

![alt text](images/HostSession.png)

![alt text](images/PlayGame.png)


### 9. Clear and Informative Result Views (Admin + Player) 

- The **admin result screen** provides: 
  - Speed-based scoring formula and explanation. 
  - Top player rankings. 
  - Bar chart of correctness per question. 
  - Line chart of average response time. 
- The **player result screen** includes: 
  - Total score versus full score. 
  - Per-question correctness, time taken, and score. 
  - Friendly formatting with `✅`, `❌`, and structured table layout. 

  ![alt text](images/AdminResult.png) 
  ![alt text](images/PlayerResult.png)


### 10. Session History Review & Batch Game Deletion 

- The "Past Sessions" view allows admins to explore previous sessions by game, with a filterable list of Session IDs. 
- Admins can preview session data or open the full result view for each past session. 

![alt text](images/PastSession.png)

---

All of the above UI/UX features have been designed and implemented according to the principles taught in lectures, emphasizing usability, responsiveness, clarity, and user engagement. 
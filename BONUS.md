1. To enhance the usability of the Dashboard page, we implemented a batch delete functionality that allows users to select and delete multiple game items at once.(The selected cards are visually highlighted using blue borders and drop shadows.)

2. We implemented a reusable SearchBar component to enhance data accessibility across both the Dashboard and PastSessions pages. It supports real-time filtering based on game name or session ID, with a clean interface featuring a search icon, a clear button, and visual styling for improved UX. The component includes a debounce mechanism to optimize performance during fast typing, ensuring smooth interaction even with larger datasets.

3. We have implemented a export game as .json function, which can be founded at edit game screen. By clicking the export game button, the admin could export all necessary game data, include meta data and question data, so that they can share the game with other user, and make the game reuseable by others.

4. After a admin start a game, there will appear a copyable session id visible on that game card, using emoji📋 to indicate that can click it to copy session id, so that the admin can easier share the seesion id with plaers, suitable for situation like game answering active during class, teacher share the session id to students.

5. After copy URL or session id, there will have a nice pop up to indicate that action is done, so the user can aware.

6. By clicking the web logo at top left, it will back to the root url which is a join session.
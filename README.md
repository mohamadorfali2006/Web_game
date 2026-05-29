🎮 QR Sumo Arena
A real-time multiplayer web game where players compete in an open arena to control the center and eliminate opponents.
📖 Game Concept
QR Sumo Arena is a fun and simple multiplayer game where:

🎯 Players join the game by scanning a QR code on their mobile phone
📱 Each player controls their character using a virtual Joystick and a Dash button
🏛️ The arena runs on a realistic physics engine where players can push each other
⚔️ When a player falls off the edge or gets pushed out of the arena, they are eliminated
👑 The last player remaining in the arena wins!

🎮 How to Play
On the Host Device (Host Screen):

Open http://localhost:3000 on a large screen or display
You will see:

🏟️ The arena with all players
📊 A list of connected player names
🎲 A QR code for joining
🎉 A winner message at the end of the round
🔄 A reset button to start a new round



On the Player's Phone (Controller):

Open your phone and scan the QR code from the main screen
Enter your name
Use the Joystick to move
Press the Dash button for a quick burst of speed
Try to stay in the arena and knock out your opponents!

🚀 How to Run
Requirements:

Node.js and npm
A modern browser that supports WebSockets
A local network (server and devices on the same network)

Steps:
bash# 1. Navigate to the project folder
cd Web_game

# 2. Install dependencies
npm install

# 3. Start the server
npm run dev
After that:

Host page: http://localhost:3000
Controller page: http://localhost:3000/play (or scan the QR code)

⚙️ Customizing Game Settings
Adjusting Player Speed (MAX_SPEED)
If you feel the speed is too fast or too slow, you can easily change it!
📍 File: public/host.html
🔍 Look for:
javascriptconst MAX_SPEED = 1.3;  // Line 334
✏️ Adjust the value:

Higher value (e.g. 2.0) = Faster players ⚡
Lower value (e.g. 0.8) = Slower players 🐢

Example:
javascriptconst MAX_SPEED = 1.8;  // Faster speed
After editing, save the file and reload the page in your browser.
📁 Project Structure
Web_game/
├── server.js              # Main server (Node.js + Express + Socket.IO)
├── package.json           # Dependencies and metadata
├── public/
│   ├── host.html         # Host page (main screen)
│   └── controller.html   # Controller page (mobile phone)
└── README.md             # This file
🛠️ Technologies Used
TechnologyUsageNode.js + ExpressBackend serverSocket.IOReal-time communication between playersMatter.jsPhysics engineHTML5 CanvasRendering the arena and movementQRCodeGenerating QR codes for joining
💡 Gameplay Tips

🎯 Use Dash wisely for quick bursts and escaping opponents
🛡️ Try to stay in the center of the arena and avoid the edges
👥 Play with your friends — the more players, the more exciting it gets!
🔄 Ask the game host to reset the round when it's over

📞 Support & Troubleshooting
If you run into an issue:

Make sure the server is running (npm run dev)
Check that your phone and computer are on the same network
Try reloading the page
Make sure port 3000 is not already in use


Enjoy QR Sumo Arena! 🎮🏆

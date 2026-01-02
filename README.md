# Ghost in the Browser

## Project Concept

"Ghost in the Browser" is a Java-based automation project that demonstrates how a program can pilot a real web browser (Chrome) to perform authenticated interactions on a web application. The project simulates legitimate user behavior after authentication, highlighting the risks of automation in web environments without exploiting security vulnerabilities.

### Key Features:

- **Browser Automation**: Uses Selenium WebDriver to control Chrome browser.
- **Authentication Simulation**: Logs into a mini web application using username/password.
- **Session Maintenance**: Maintains authenticated session via browser state/cookies.
- **Internal Action**: Performs a targeted action (sending a message) post-login.
- **Defense Mechanisms**: Includes simple JavaScript-based detection for automation attempts.

## Project Structure

```
ghost-in-the-browser/
├── site/                     # Mini web application (target)
│   ├── login.html            # Login page
│   ├── dashboard.html        # Post-login dashboard
│   ├── message.html          # Message sending page
│   ├── style.css             # Basic styling
│   └── script.js             # Client-side logic and simple detection
├── automation/               # Java Selenium automation code
│   ├── BrowserConfig.java    # Browser setup and main execution
│   ├── LoginBot.java         # Automated login
│   ├── ProfileBot.java       # Automated Profile Settings
│   └── SendMessageBot.java   # Automated message sending
├── defense/
│   └── SimpleDetection.js    # Automation detection script
├── server/                   # Node.js backend server
│   ├── server.js             # Express server with SQLite database
│   └── package.json          # Node.js dependencies
├── drivers/
│   └── chromedriver.exe      # Chrome WebDriver (download separately)
└── README.md                 # This file
```

## Setup Instructions

### Prerequisites

- Node.js (version 24 )
- Chrome browser installed
- Selenium WebDriver JARs (download from [Selenium Downloads](https://www.selenium.dev/downloads/))

### Steps

1. **Clone or download the project** to my local machine.

2. **Install Node.js dependencies**:

   ```
   cd server
   npm install
   cd ..
   ```

3. **Download ChromeDriver**:

   - Go to [ChromeDriver Downloads](https://chromedriver.chromium.org/downloads)
   - Download the version matching your Chrome browser version.
   - Place `chromedriver.exe` in the `drivers/chromedriver-win64/` directory (already present in this setup).

4. **Download Selenium JARs**:

   - Download `selenium-java-4.39.0.zip` from Selenium downloads.
   - Extract the JARs (e.g., `selenium-java-4.1.2.jar`, `selenium-chrome-driver-4.1.2.jar`, etc.).
   - Place them in a `lib/` directory or add to your classpath.

5. **Compile the Java code**:

   ```
   javac -cp "lib/*" automation/*.java
   ```

6. **Start the server**:
   ```
   cd server
   node server.js
   ```
   The server will run on `http://localhost:3000` and serve the website with backend API and Mango database.

## Running the Automation

1. Ensure the Node.js server is running on `http://localhost:3000`.

2. Run the Java program:

   ```
   java -cp ".:lib/*" automation.BrowserConfig
   ```

3. The automation will:
   - Launch Chrome browser
   - Navigate to login page
   - Enter credentials (admin/password)
   - Login and access dashboard
   - Navigate to message page
   - Send a sample message
   - Close the browser

## Security Interpretation

This project illustrates the "Ghost in the Browser" concept:

- **Browser as Identity Relay**: Automation uses the browser as a proxy for human-like interactions.
- **Legitimate Automation Risks**: Shows how post-authentication automation can perform actions indistinguishable from human users.
- **Detection Challenges**: Highlights the difficulty in distinguishing automated scripts from real users.
- **Abuse Potential**: Demonstrates risks like spam, unauthorized actions, or data scraping in authenticated environments.

### Defense Mechanisms

- The included `SimpleDetection.js` provides basic detection based on:
  - Rapid clicking/interactions
  - Frequent form submissions
  - Headless browser indicators
  - Unusual timing patterns

In a real-world scenario, more sophisticated detection (CAPTCHA, behavioral analysis) would be needed.

## Notes

- The automation runs in non-headless mode by default for visibility. Uncomment the headless option in `BrowserConfig.java` for background execution.
- Credentials are hardcoded for demonstration (admin/password).
- No security exploits are used; all interactions are legitimate post-authentication.

## Educational Purpose

This project is for educational purposes to understand web automation risks and defenses. Use responsibly and ethically.


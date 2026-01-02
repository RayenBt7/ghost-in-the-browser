import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

public class BrowserConfig {
    public static WebDriver setupDriver() {
        // Set path to chromedriver
        System.setProperty("webdriver.chrome.driver", "drivers/chromedriver-win64/chromedriver.exe");

        ChromeOptions options = new ChromeOptions();
        // Uncomment for headless mode
        // options.addArguments("--headless");
        options.addArguments("--disable-blink-features=AutomationControlled");
        options.addArguments("--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36");
        options.addArguments("--disable-extensions");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");

        WebDriver driver = new ChromeDriver(options);
        driver.manage().window().maximize();
        return driver;
    }

    public static void main(String[] args) {
        WebDriver driver = setupDriver();

        try {
            // Base URL (assuming served locally, e.g., http://localhost:3000)
            String baseUrl = "http://localhost:3000";

            System.out.println("Starting Ghost in the Browser automation...");

            // Phase 1: Login
            System.out.println("Phase 1: Logging in...");
            LoginBot loginBot = new LoginBot(driver);
            loginBot.login(baseUrl, "charlie@ghost.com", "password");

            // Phase 2: Update Profile
            System.out.println("Phase 2: Updating profile...");
            ProfileBot profileBot = new ProfileBot(driver);
            profileBot.updateProfile("Ghost Automation", "Automated profile update test");

            // Phase 3: Send Messages
            System.out.println("Phase 3: Sending messages...");
            SendMessageBot sendBot = new SendMessageBot(driver);
            sendBot.sendMessageToUser("alice@ghost.com", "Hello from Ghost in the Browser automation!");
            sendBot.sendMessageToUser("bob@ghost.com", "Testing automated chat functionality");

            // Phase 4: Browse Dashboard
            System.out.println("Phase 4: Browsing dashboard...");
            browseDashboard(driver);

            System.out.println("Automation completed successfully!");

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Automation was interrupted: " + e.getMessage());
        } catch (Exception e) {
            System.err.println("Automation failed: " + e.getMessage());
            e.printStackTrace();
        } finally {
            System.out.println("Closing browser...");
            driver.quit();
        }
    }

    private static void browseDashboard(WebDriver driver) throws InterruptedException {
        // Simulate natural browsing behavior
        System.out.println("Simulating dashboard browsing...");

        org.openqa.selenium.support.ui.WebDriverWait wait = new org.openqa.selenium.support.ui.WebDriverWait(driver, java.time.Duration.ofSeconds(10));

        // Navigate to Profile page using sidebar navigation
        try {
            org.openqa.selenium.WebElement profileNav = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.elementToBeClickable(
                org.openqa.selenium.By.cssSelector("a[data-page='profile'], .nav-item[data-page='profile']")
            ));
            profileNav.click();
            System.out.println("Navigated to Profile page");
            Thread.sleep(2000);
        } catch (Exception e) {
            System.out.println("Could not navigate to Profile page: " + e.getMessage());
        }

        // Navigate to Chat page using sidebar navigation
        try {
            org.openqa.selenium.WebElement chatNav = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.elementToBeClickable(
                org.openqa.selenium.By.cssSelector("a[data-page='chat'], .nav-item[data-page='chat']")
            ));
            chatNav.click();
            System.out.println("Navigated to Chat page");
            Thread.sleep(3000);
        } catch (Exception e) {
            System.out.println("Could not navigate to Chat page: " + e.getMessage());
        }

        // Navigate back to Dashboard page using sidebar navigation
        try {
            org.openqa.selenium.WebElement dashboardNav = wait.until(org.openqa.selenium.support.ui.ExpectedConditions.elementToBeClickable(
                org.openqa.selenium.By.cssSelector("a[data-page='dashboard'], .nav-item[data-page='dashboard']")
            ));
            dashboardNav.click();
            System.out.println("Navigated back to Dashboard page");
            Thread.sleep(2000);
        } catch (Exception e) {
            System.out.println("Could not navigate to Dashboard page: " + e.getMessage());
        }

        System.out.println("Dashboard browsing completed.");
    }
}

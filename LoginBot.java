import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;
import java.lang.Thread;

public class LoginBot {
    private WebDriver driver;

    public LoginBot(WebDriver driver) {
        this.driver = driver;
    }

    public void login(String url, String email, String password) throws InterruptedException {
        driver.get(url + "/login.html");

        // Wait for page to load
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));

        // Ensure login tab is active
        WebElement loginTab = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-tab='login']")));
        if (!loginTab.getAttribute("class").contains("active")) {
            loginTab.click();
            Thread.sleep(500);
        }

        // Enter email
        WebElement emailField = wait.until(ExpectedConditions.elementToBeClickable(By.id("loginEmail")));
        typeHumanLike(emailField, email);
        Thread.sleep(1500); // Pause to see email entry

        // Enter password
        WebElement passwordField = wait.until(ExpectedConditions.elementToBeClickable(By.id("loginPassword")));
        typeHumanLike(passwordField, password);
        Thread.sleep(1500); // Pause to see password entry

        // Submit form
        WebElement submitButton = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("#loginForm button[type='submit']")));
        submitButton.click();
        Thread.sleep(3000); // Pause to see login process

        // Wait for redirect to dashboard
        wait.until(ExpectedConditions.urlContains("dashboard.html"));
        Thread.sleep(2000); // Pause to see dashboard
    }

    private void typeHumanLike(WebElement element, String text) throws InterruptedException {
        for (char c : text.toCharArray()) {
            element.sendKeys(String.valueOf(c));
            Thread.sleep(100 + (int)(Math.random() * 150)); // 100-250ms between keystrokes
        }
    }
}

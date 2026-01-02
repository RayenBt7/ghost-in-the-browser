import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;
import java.lang.Thread;

public class ProfileBot {
    private WebDriver driver;

    public ProfileBot(WebDriver driver) {
        this.driver = driver;
    }

    public void updateProfile(String name, String bio) throws InterruptedException {
        // Navigate to profile page
        driver.get(driver.getCurrentUrl().replace("dashboard.html", "profile.html"));
        Thread.sleep(2000); // Pause to see profile page

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // Update name
        WebElement nameField = wait.until(ExpectedConditions.elementToBeClickable(By.id("profileName")));
        nameField.clear();
        typeHumanLike(nameField, name);
        Thread.sleep(1000);

        // Update bio
        WebElement bioField = wait.until(ExpectedConditions.elementToBeClickable(By.id("profileBio")));
        bioField.clear();
        typeHumanLike(bioField, bio);
        Thread.sleep(1000);

        // Submit profile form
        WebElement profileForm = driver.findElement(By.id("profileForm"));
        profileForm.submit();

        // Handle the alert that appears after profile update
        try {
            org.openqa.selenium.Alert alert = wait.until(ExpectedConditions.alertIsPresent());
            alert.accept(); // Accept the alert
            System.out.println("Profile update alert accepted: " + alert.getText());
        } catch (Exception e) {
            System.out.println("No alert found after profile update");
        }

        Thread.sleep(2000); // Pause to see success message
    }

    public void uploadAvatar(String imagePath) throws InterruptedException {
        // Navigate to profile page if not already there
        if (!driver.getCurrentUrl().contains("profile.html")) {
            driver.get(driver.getCurrentUrl().replace("dashboard.html", "profile.html"));
            Thread.sleep(2000);
        }

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // Find avatar input and upload file
        WebElement avatarInput = wait.until(ExpectedConditions.elementToBeClickable(By.id("avatarInput")));
        avatarInput.sendKeys(imagePath);

        // Wait for upload success message
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.className("message"), "Avatar updated"));
        Thread.sleep(3000); // Pause to see uploaded avatar
    }

    private void typeHumanLike(WebElement element, String text) throws InterruptedException {
        for (char c : text.toCharArray()) {
            element.sendKeys(String.valueOf(c));
            Thread.sleep(120 + (int)(Math.random() * 180)); // 120-300ms between keystrokes
        }
    }
}

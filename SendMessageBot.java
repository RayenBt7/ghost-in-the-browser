import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;
import java.lang.Thread;

public class SendMessageBot {
    private WebDriver driver;

    public SendMessageBot(WebDriver driver) {
        this.driver = driver;
    }

    public void sendMessage(String message) throws InterruptedException {
        // Legacy method - navigate to old message page
        driver.get(driver.getCurrentUrl().replace("dashboard.html", "message.html"));
        Thread.sleep(2000); // Pause to see message page

        // Wait for page to load
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // Enter message
        WebElement messageField = wait.until(ExpectedConditions.elementToBeClickable(By.id("message")));
        messageField.sendKeys(message);
        Thread.sleep(2000); // Pause to see message entry

        // Submit form
        WebElement submitButton = driver.findElement(By.cssSelector("button[type='submit']"));
        submitButton.click();
        Thread.sleep(3000); // Pause to see submission

        // Wait for status update
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("status"), "Message sent"));
        Thread.sleep(2000); // Pause to see success message
    }

    public void sendMessageToUser(String recipientEmail, String message) throws InterruptedException {
        // Navigate to chat page by clicking the navigation button (not direct URL change)
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));

        // Click on the Chat navigation button in the sidebar
        try {
            WebElement chatNavButton = wait.until(ExpectedConditions.elementToBeClickable(
                By.cssSelector("a[data-page='chat'], .nav-item[data-page='chat'], #chatNav")
            ));
            chatNavButton.click();
            System.out.println("Clicked Chat navigation button");
        } catch (Exception e) {
            // Fallback: try to find chat link by text
            try {
                WebElement chatLink = driver.findElement(By.linkText("Chat"));
                chatLink.click();
                System.out.println("Clicked Chat link by text");
            } catch (Exception e2) {
                // Last resort: direct navigation
                driver.get(driver.getCurrentUrl().replace("dashboard.html", "chat.html"));
                System.out.println("Used direct URL navigation to chat page");
            }
        }

        Thread.sleep(3000); // Wait for chat page to load completely

        // Find user in the users list and start conversation
        try {
            // Wait for users list to be populated (it loads dynamically)
            Thread.sleep(3000); // Give time for AJAX to load users

            // Look for user by email in the user list - based on actual HTML structure
            WebElement userElement = null;

            // Try different selectors for user elements based on the actual chat.html structure
            String[] userSelectors = {
                // Direct user-item div containing the email
                "//div[contains(@class, 'user-item')]//p[text()='" + recipientEmail + "']//ancestor::div[contains(@class, 'user-item')]",
                // User item by partial email match (username part)
                "//div[contains(@class, 'user-item')]//p[contains(text(), '" + recipientEmail.split("@")[0] + "')]//ancestor::div[contains(@class, 'user-item')]",
                // More flexible selector for user items
                "//div[@class='user-item' and .//p[text()='" + recipientEmail + "']]",
                // Alternative: find by user-info div containing the email
                "//div[contains(@class, 'user-info')]//p[text()='" + recipientEmail + "']//ancestor::div[contains(@class, 'user-item')]"
            };

            for (String selector : userSelectors) {
                try {
                    userElement = wait.until(ExpectedConditions.elementToBeClickable(By.xpath(selector)));
                    System.out.println("Found user element with selector: " + selector);
                    break;
                } catch (Exception e) {
                    System.out.println("Selector failed: " + selector + " - " + e.getMessage());
                    continue;
                }
            }

            if (userElement == null) {
                // Try a more direct approach - find all user items and check their text content
                try {
                    java.util.List<org.openqa.selenium.WebElement> userItems = driver.findElements(By.cssSelector("#usersList .user-item"));
                    System.out.println("Found " + userItems.size() + " user items in the list");

                    for (org.openqa.selenium.WebElement item : userItems) {
                        String itemText = item.getText();
                        System.out.println("User item text: " + itemText);
                        if (itemText.contains(recipientEmail) || itemText.contains(recipientEmail.split("@")[0])) {
                            userElement = item;
                            System.out.println("Found matching user item by text content");
                            break;
                        }
                    }
                } catch (Exception e) {
                    System.out.println("Failed to search user items by text: " + e.getMessage());
                }
            }

            if (userElement == null) {
                throw new RuntimeException("Could not find user element with any selector");
            }

            userElement.click();
            System.out.println("Clicked on user: " + recipientEmail);
            Thread.sleep(3000); // Wait for conversation to open

        } catch (Exception e) {
            System.out.println("User " + recipientEmail + " not found in visible list: " + e.getMessage());
            throw new RuntimeException("Could not find user: " + recipientEmail);
        }

        // Wait for message input to be available
        WebElement messageInput = wait.until(ExpectedConditions.elementToBeClickable(By.id("messageInput")));
        typeHumanLike(messageInput, message);
        Thread.sleep(1000);

        // Find and click send button
        try {
            WebElement sendButton = driver.findElement(By.id("sendMessage"));
            sendButton.click();
            System.out.println("Clicked send button by ID");
        } catch (Exception e) {
            // Try alternative send button selectors
            try {
                WebElement sendButton = driver.findElement(By.cssSelector("button[type='submit'], .send-btn, #sendBtn"));
                sendButton.click();
                System.out.println("Clicked send button by CSS selector");
            } catch (Exception e2) {
                System.out.println("Could not find send button: " + e2.getMessage());
                throw e2;
            }
        }

        // Wait for message to appear in chat
        try {
            wait.until(ExpectedConditions.textToBePresentInElementLocated(By.className("messages-container"), message));
            System.out.println("Message appeared in chat successfully");
        } catch (Exception e) {
            System.out.println("Message may not have appeared in chat, but send was attempted");
        }

        Thread.sleep(2000); // Pause to see sent message
    }

    private void typeHumanLike(WebElement element, String text) throws InterruptedException {
        for (char c : text.toCharArray()) {
            element.sendKeys(String.valueOf(c));
            Thread.sleep(120 + (int)(Math.random() * 180)); // 120-300ms between keystrokes
        }
    }
}

package prepwise.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.Locale;
import java.util.Scanner;

/**
 * Reads and validates common values from the console.
 */
public class InputHelper {
    private static final DateTimeFormatter DATE_TIME_FORMAT =
            DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm")
                    .withResolverStyle(ResolverStyle.STRICT);
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("uuuu-MM-dd")
                    .withResolverStyle(ResolverStyle.STRICT);

    private final Scanner scanner;

    public InputHelper(Scanner scanner) {
        this.scanner = scanner;
    }

    public String promptNonEmpty(String prompt) {
        while (true) {
            System.out.print(prompt);
            String value = scanner.nextLine().trim();
            if (!value.isEmpty()) {
                return value;
            }
            System.out.println("Please enter a value.");
        }
    }

    public String promptNonEmptyMax(String prompt, int maximumLength) {
        while (true) {
            String value = promptNonEmpty(prompt);
            if (value.length() <= maximumLength) {
                return value;
            }
            System.out.println("Please use " + maximumLength + " characters or fewer.");
        }
    }

    public int promptPositiveInt(String prompt) {
        while (true) {
            int value = promptInt(prompt);
            if (value > 0) {
                return value;
            }
            System.out.println("Please enter a number greater than zero.");
        }
    }

    public long promptPositiveLong(String prompt) {
        while (true) {
            System.out.print(prompt);
            String value = scanner.nextLine().trim();
            try {
                long number = Long.parseLong(value);
                if (number > 0) {
                    return number;
                }
            } catch (NumberFormatException exception) {
                System.out.println("Please enter a whole number greater than zero.");
                continue;
            }
            System.out.println("Please enter a whole number greater than zero.");
        }
    }

    public int promptInt(String prompt) {
        while (true) {
            System.out.print(prompt);
            String value = scanner.nextLine().trim();
            try {
                return Integer.parseInt(value);
            } catch (NumberFormatException exception) {
                System.out.println("Please enter a whole number.");
            }
        }
    }

    public String promptOption(String prompt, String... choices) {
        while (true) {
            String value = promptNonEmpty(prompt).toUpperCase(Locale.ROOT);
            for (String choice : choices) {
                if (choice.equals(value)) {
                    return value;
                }
            }
            System.out.println("Choose one of: " + String.join(", ", choices) + ".");
        }
    }

    public LocalDate promptDate(String prompt) {
        while (true) {
            String value = promptNonEmpty(prompt);
            try {
                return parseDate(value);
            } catch (DateTimeParseException exception) {
                System.out.println("Use a valid date in yyyy-MM-dd format.");
            }
        }
    }

    public LocalDateTime promptDateTime(String prompt) {
        while (true) {
            String value = promptNonEmpty(prompt);
            try {
                return parseDateTime(value);
            } catch (DateTimeParseException exception) {
                System.out.println("Use a valid date and time in yyyy-MM-dd HH:mm format.");
            }
        }
    }

    public boolean confirm(String prompt) {
        while (true) {
            String answer = promptNonEmpty(prompt + " (y/n): ");
            if (answer.equalsIgnoreCase("y")) {
                return true;
            }
            if (answer.equalsIgnoreCase("n")) {
                return false;
            }
            System.out.println("Please answer y or n.");
        }
    }

    public static LocalDateTime parseDateTime(String value) {
        return LocalDateTime.parse(value, DATE_TIME_FORMAT);
    }

    public static LocalDate parseDate(String value) {
        return LocalDate.parse(value, DATE_FORMAT);
    }

    public static boolean isValidStatus(String value) {
        return value != null && switch (value.toUpperCase(Locale.ROOT)) {
            case "NOT_STARTED", "IN_PROGRESS", "COMPLETED" -> true;
            default -> false;
        };
    }

    public static boolean isValidPriority(String value) {
        return value != null && switch (value.toUpperCase(Locale.ROOT)) {
            case "LOW", "NORMAL", "HIGH" -> true;
            default -> false;
        };
    }
}

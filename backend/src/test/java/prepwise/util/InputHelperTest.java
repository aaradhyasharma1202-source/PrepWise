package prepwise.util;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Checks date, topic status, and priority input validation.
 */
class InputHelperTest {
    @Test
    void parsesValidDateAndTime() {
        assertEquals(
                LocalDateTime.of(2026, 11, 27, 9, 30),
                InputHelper.parseDateTime("2026-11-27 09:30")
        );
    }

    @Test
    void rejectsImpossibleDateAndTime() {
        assertThrows(
                DateTimeParseException.class,
                () -> InputHelper.parseDateTime("2026-02-30 09:30")
        );
    }

    @Test
    void acceptsOnlyKnownStatusAndPriorityValues() {
        assertTrue(InputHelper.isValidStatus("COMPLETED"));
        assertFalse(InputHelper.isValidStatus("DONE"));
        assertTrue(InputHelper.isValidPriority("normal"));
        assertFalse(InputHelper.isValidPriority("URGENT"));
    }
}

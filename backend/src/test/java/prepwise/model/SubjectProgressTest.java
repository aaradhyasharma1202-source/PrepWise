package prepwise.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Checks progress percentages, including subjects without topics.
 */
class SubjectProgressTest {
    @Test
    void calculatesCompletedTopicPercentage() {
        SubjectProgress progress =
                new SubjectProgress("CS101", "Programming", 2, 5, 1, 3);

        assertEquals(40, progress.getTopicCompletionPercent());
    }

    @Test
    void reportsZeroWhenThereAreNoTopics() {
        SubjectProgress progress =
                new SubjectProgress("CS101", "Programming", 0, 0, 0, 0);

        assertEquals(0, progress.getTopicCompletionPercent());
    }
}

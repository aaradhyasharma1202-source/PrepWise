package prepwise.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;

/**
 * Checks that password hashes use the supplied salt and can be verified.
 */
class HashUtilTest {
    @Test
    void generatedSaltsProduceDifferentHashes() {
        String firstSalt = HashUtil.generateSalt();
        String secondSalt = HashUtil.generateSalt();

        assertNotEquals(firstSalt, secondSalt);
        assertNotEquals(
                HashUtil.hashPassword("study123", firstSalt),
                HashUtil.hashPassword("study123", secondSalt)
        );
    }

    @Test
    void verifiesOnlyTheCorrectPassword() {
        String salt = HashUtil.generateSalt();
        String hash = HashUtil.hashPassword("study123", salt);

        assertTrue(HashUtil.verifyPassword("study123", salt, hash));
        assertFalse(HashUtil.verifyPassword("incorrect", salt, hash));
    }
}

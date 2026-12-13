USE prepwise;

-- Replace each placeholder in Workbench before executing; do not save credentials.
SET @teacher_username = 'replace_with_admin_username';
SET @teacher_email = 'replace_with_admin_email';
SET @teacher_full_name = 'replace_with_admin_name';
SET @teacher_password = 'replace_with_a_strong_password';
SET @teacher_salt = LOWER(HEX(RANDOM_BYTES(16)));

INSERT INTO users (
    username,
    email,
    full_name,
    role,
    password_hash,
    password_salt
)
VALUES (
    @teacher_username,
    @teacher_email,
    @teacher_full_name,
    'teacher',
    LOWER(SHA2(CONCAT(@teacher_salt, @teacher_password), 256)),
    @teacher_salt
);

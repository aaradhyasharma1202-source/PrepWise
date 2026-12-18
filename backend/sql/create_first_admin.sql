-- Replace each placeholder in Workbench before executing; do not save credentials.
SET @admin_username = 'replace_with_admin_username';
SET @admin_email = 'replace_with_admin_email';
SET @admin_full_name = 'replace_with_admin_name';
SET @admin_password = 'replace_with_a_strong_password';
SET @admin_salt = LOWER(HEX(RANDOM_BYTES(16)));

INSERT INTO users (
    username,
    email,
    full_name,
    role,
    password_hash,
    password_salt
)
VALUES (
    @admin_username,
    @admin_email,
    @admin_full_name,
    'admin',
    LOWER(SHA2(CONCAT(@admin_salt, @admin_password), 256)),
    @admin_salt
);

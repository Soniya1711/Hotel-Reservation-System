

 // Set the number of iterations used for password hashing
const ITERATIONS = 600000;

// Convert binary data into hexadecimal format
function toHex(buffer) {

    // Convert each byte into a two-digit hexadecimal value
    return Array.from(new Uint8Array(buffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Securely hash a password before storing it in the database
export async function hashPassword(password) {

    // Generate a random 16-byte salt for the password
    const salt = crypto.getRandomValues(new Uint8Array(16));

    // Import the password as a cryptographic key
    const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    // Generate the password hash using PBKDF2 and SHA-256
    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: ITERATIONS,
            hash: "SHA-256"
        },
        key,
        256
    );

    // Return the algorithm, iteration count, salt and password hash
    return `pbkdf2$${ITERATIONS}$${toHex(salt)}$${toHex(hash)}`;
}

// Convert hexadecimal data back into binary format
function fromHex(hex) {

    // Convert each pair of hexadecimal characters into a byte
    return new Uint8Array(
        hex.match(/.{2}/g).map(byte => parseInt(byte, 16))
    );
}

// Verify an entered password against the stored password hash
export async function verifyPassword(password, storedHash) {

    // Separate the algorithm, iterations, salt and hash
    const [algorithm, iterations, saltHex, hashHex] = storedHash.split("$");

    // Check that the stored password information is valid
    if (algorithm !== "pbkdf2" || !iterations || !saltHex || !hashHex) {
        return false;
    }

    // Import the entered password as a cryptographic key
    const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    // Generate a new hash using the stored salt and iteration count
    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: fromHex(saltHex),
            iterations: Number(iterations),
            hash: "SHA-256"
        },
        key,
        256
    );

    // Convert the newly generated hash into a byte array
    const actual = new Uint8Array(hash);

    // Convert the original stored hash into a byte array
    const expected = fromHex(hashHex);

    // Check whether both hashes have the same length
    if (actual.length !== expected.length) return false;

    // Compare both hashes to check whether the passwords match
    let difference = 0;

    for (let i = 0; i < actual.length; i++) {
        difference |= actual[i] ^ expected[i];
    }

    // Return true if the hashes match, otherwise return false
    return difference === 0;
}

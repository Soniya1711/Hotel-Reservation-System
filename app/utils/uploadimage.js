/*
 * IMAGE UPLOAD UTILITY
 * Handles the validation and storage of uploaded room images.
 * Checks the file size, supported image format and file signature
 * before saving the image to the uploads directory.
 *
 * Parameter:
 * image: The uploaded image file received from the submitted form.
 */

// Save an uploaded room image
export default async function uploadImage(image) {

    // Check whether an image was selected
    // Ensure the uploaded value is a File object and is not empty.
    if (!(image instanceof File) || image.size === 0) {
        throw new Error("Please select an image.");
    }

    // Maximum allowed file size: 5 MB
    const maxSize = 5 * 1024 * 1024;

    // Reject images that exceed the maximum permitted file size.
    if (image.size > maxSize) {
        throw new Error("Image must not exceed 5 MB.");
    }

    // Supported image formats
    // Map each accepted MIME type to its corresponding file extension.
    const allowedTypes = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    // Retrieve the file extension based on the uploaded image's MIME type.
    const extension = allowedTypes[image.type];

    // Reject unsupported image formats.
    if (!extension) {
        throw new Error(
            "Only JPG, PNG and WEBP images are allowed."
        );
    }

    // Read the image contents
    // Convert the uploaded file into a byte array for signature
    // validation and storage.
    const imageBytes = new Uint8Array(
        await image.arrayBuffer()
    );

    // Check the actual file signature
    // Verify the file's binary contents rather than relying
    // only on the MIME type provided by the browser.

    // Check whether the file begins with the standard JPEG signature.
    const isJpeg =
        imageBytes[0] === 0xff &&
        imageBytes[1] === 0xd8 &&
        imageBytes[2] === 0xff;

    // Check whether the first eight bytes match the standard PNG signature.
    const isPng =
        [137, 80, 78, 71, 13, 10, 26, 10]
            .every((byte, index) => imageBytes[index] === byte);

    // Check whether the file contains the RIFF and WEBP identifiers
    // at the expected byte positions.
    const isWebp =
        String.fromCharCode(...imageBytes.slice(0, 4)) === "RIFF" &&
        String.fromCharCode(...imageBytes.slice(8, 12)) === "WEBP";

    // Ensure the detected file signature matches the expected image format.
    // Reject files whose binary signature does not match their declared type.
    if (
        (extension === "jpg" && !isJpeg) ||
        (extension === "png" && !isPng) ||
        (extension === "webp" && !isWebp)
    ) {
        throw new Error("Invalid image file.");
    }

    // Generate a unique image filename
    // Use a randomly generated UUID to avoid filename conflicts
    // and append the validated file extension.
    const filename =
        `${crypto.randomUUID()}.${extension}`;

    // Create the uploads folder if it does not exist
    // The recursive option allows the directory creation to succeed
    // even when the directory already exists.
    await Deno.mkdir("./uploads", {
        recursive: true
    });

    // Save the uploaded image
    // Write the validated image bytes to the uploads directory
    // using the generated filename.
    await Deno.writeFile(
        `./uploads/${filename}`,
        imageBytes
    );

    // Return the path to store in MySQL
    // This path is used to retrieve and display the uploaded room image.
    return `/uploads/${filename}`;
}
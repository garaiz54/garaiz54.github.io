/**
 * Ethan Garaizar  2026
 * Byte Encoder
 * For Dr. Ivanov
 * Converts bytes to a lowercase hexadecimal string.
 * Provides utility functions for converting binary data between hexadecimal, Base64, and Base64URL formats,
 *  ensuring accurate encoding, decoding, and validation of data used in cryptographic operations.
*/
function bytesToHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
/** Converts an even-length hexadecimal string to bytes. */
function hexToBytes(hex) {
    if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
        throw new Error('Invalid hexadecimal string');
    }
    const result = new Uint8Array(hex.length / 2);
    for (let i = 0; i < result.length; i++) {
        result[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return result;
}
/** Encodes binary data using standard padded Base64. */
function bytesToBase64(bytes) {
    const chunks = [];
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        chunks.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
    }
    return btoa(chunks.join(''));
}
/** Decodes standard padded Base64; rejects malformed input. */
function base64ToBytes(base64) {
    if (base64.length % 4 !== 0 ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
        throw new Error('Invalid Base64 string');
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++)
        bytes[i] = binary.charCodeAt(i);
    return bytes;
}
/** Encodes bytes to unpadded URL-safe Base64 (used by JWK). */
function bytesToBase64Url(bytes) {
    return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/**
 * Decodes unpadded or correctly padded Base64URL to bytes.
 * Rejects malformed input and noncanonical trailing pad bits.
 */
function base64UrlToBytes(value) {
    if (!/^[A-Za-z0-9_-]*={0,2}$/.test(value)) {
        throw new Error('Invalid Base64URL string');
    }
    const unpadded = value.replace(/=+$/, '');
    if (unpadded.length % 4 === 1) {
        throw new Error('Invalid Base64URL length');
    }
    const expectedPadding = (4 - (unpadded.length % 4)) % 4;
    const actualPadding = value.length - unpadded.length;
    if (actualPadding !== 0 && actualPadding !== expectedPadding) {
        throw new Error('Invalid Base64URL padding');
    }
    const standard = unpadded.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = base64ToBytes(standard.padEnd(standard.length + expectedPadding, '='));
    if (bytesToBase64Url(decoded) !== unpadded) {
        throw new Error('Noncanonical Base64URL encoding');
    }
    return decoded;
}

window.ByteEncoding={bytesToHex,hexToBytes,bytesToBase64,base64ToBytes,bytesToBase64Url,base64UrlToBytes};

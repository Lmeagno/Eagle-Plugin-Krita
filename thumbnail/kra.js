const fs = require('fs');
const imageSize = require('./../js/image-size.js');

module.exports = async ({ src, dest, item }) => {
    // Add timeout to prevent hanging
    const timeout = 30000; // 30 seconds
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('KRA thumbnail generation timed out after 30 seconds')), timeout);
    });

    const workPromise = (async () => {
        try {
            // Verify source file exists first
            if (!fs.existsSync(src)) {
                throw new Error(`Source file not found: ${src}`);
            }

            const kra = require('./../js/kra-util.js');

			// Extract and generate thumbnail
			await kra.kra2png(src, dest);
			
			// Wait for file to be fully written
			await new Promise(resolve => setTimeout(resolve, 100));
			
			if (!fs.existsSync(dest)) {
				throw new Error(`Thumbnail file was not created at: ${dest}`);
			}
			
			const size = await imageSize(dest);

			if (size.width === 0 || size.height === 0) {
                throw new Error(`KRA file thumbnail generate fail. Invalid image size: ${size.width}x${size.height}`);
            }

			// Update item dimensions
            item.height = size.height || item.height;
            item.width = size.width || item.width;

            return item;
        }
        catch (err) {
            throw new Error(`KRA thumbnail generation error: ${err.message}`);
        }
    })();

    return Promise.race([workPromise, timeoutPromise]);
};


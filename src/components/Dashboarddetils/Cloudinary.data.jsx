// // cloudinaryUtils.js
// import dotenv from 'dotenv';
// dotenv.config();
// export const uploadToCloudinary = async (file, folder = 'civil_inspections') => {

//     // const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'your_cloud_name';
//     // const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || 'your_upload_preset';

//     const formData = new FormData();
//     formData.append('file', file);
//     formData.append('upload_preset', uploadPreset);
//     formData.append('folder', folder);
//     formData.append('timestamp', Date.now() / 1000 | 0);

//     try {
//         const response = await fetch(
//             `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
//             {
//                 method: 'POST',
//                 body: formData
//             }
//         );

//         if (!response.ok) {
//             throw new Error('Upload failed');
//         }

//         const data = await response.json();
//         return {
//             success: true,
//             url: data.secure_url,
//             public_id: data.public_id,
//             format: data.format,
//             bytes: data.bytes,
//             width: data.width,
//             height: data.height
//         };
//     } catch (error) {
//         console.error('Cloudinary upload error:', error);
//         return {
//             success: false,
//             error: error.message
//         };
//     }
// };

// export const uploadMultipleToCloudinary = async (files, folder = 'civil_inspections') => {
//     const uploadPromises = files.map(file => uploadToCloudinary(file, folder));
//     return Promise.all(uploadPromises);
// };
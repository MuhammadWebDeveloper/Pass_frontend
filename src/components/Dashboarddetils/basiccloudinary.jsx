// // cloudinaryUtils.js - Cloudinary upload utility

// const cloudinaryConfig = {
//     cloudName: process.env.REACT_APP_CLOUDINARY_CLOUD_NAME || 'your_cloud_name',
//     uploadPreset: process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || 'your_upload_preset'
// };

// // Upload a single file to Cloudinary
// export const uploadToCloudinary = async (file, folder = 'inspections') => {
//     if (!cloudinaryConfig.cloudName || !cloudinaryConfig.uploadPreset) {
//         throw new Error('Cloudinary configuration missing. Please check environment variables.');
//     }

//     const formData = new FormData();
//     formData.append('file', file);
//     formData.append('upload_preset', cloudinaryConfig.uploadPreset);
//     formData.append('folder', folder);
//     formData.append('timestamp', Math.floor(Date.now() / 1000));

//     try {
//         const response = await fetch(
//             `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
//             {
//                 method: 'POST',
//                 body: formData
//             }
//         );

//         if (!response.ok) {
//             const errorText = await response.text();
//             throw new Error(`Upload failed: ${response.status} - ${errorText}`);
//         }

//         const data = await response.json();

//         return {
//             success: true,
//             url: data.secure_url,
//             public_id: data.public_id,
//             format: data.format,
//             bytes: data.bytes,
//             width: data.width,
//             height: data.height,
//             created_at: data.created_at,
//             original_filename: data.original_filename
//         };
//     } catch (error) {
//         console.error('Cloudinary upload error:', error);
//         return {
//             success: false,
//             error: error.message
//         };
//     }
// };

// // Upload multiple files to Cloudinary
// export const uploadMultipleToCloudinary = async (files, folder = 'inspections') => {
//     const uploadPromises = files.map(file => uploadToCloudinary(file, folder));
//     return Promise.all(uploadPromises);
// };

// // Create folder path for inspection photos
// export const createInspectionFolderPath = (inspectionId = '', section = '') => {
//     let path = 'inspections';

//     if (inspectionId) {
//         path += `/${inspectionId}`;
//     }

//     if (section) {
//         path += `/${section}`;
//     }

//     return path;
// };

// // Convert base64 to File object
// export const base64ToFile = (base64String, fileName) => {
//     try {
//         let base64Data = base64String;
//         if (base64String.includes('base64,')) {
//             base64Data = base64String.split('base64,')[1];
//         }

//         const byteCharacters = atob(base64Data);
//         const byteNumbers = new Array(byteCharacters.length);
//         for (let i = 0; i < byteCharacters.length; i++) {
//             byteNumbers[i] = byteCharacters.charCodeAt(i);
//         }
//         const byteArray = new Uint8Array(byteNumbers);

//         return new File([byteArray], fileName, {
//             type: 'image/jpeg',
//             lastModified: Date.now()
//         });
//     } catch (error) {
//         console.error('Base64 conversion error:', error);
//         // Fallback method
//         const arr = base64String.split(',');
//         const mime = arr[0].match(/:(.*?);/)[1];
//         const bstr = atob(arr[1]);
//         let n = bstr.length;
//         const u8arr = new Uint8Array(n);
//         while (n--) u8arr[n] = bstr.charCodeAt(n);
//         return new File([u8arr], fileName, { type: mime });
//     }
// };
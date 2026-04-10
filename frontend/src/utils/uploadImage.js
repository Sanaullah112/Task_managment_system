import axiosInstance from "./axioInstance";

const uploadImage = async (image) => {
  const formData = new FormData();
  formData.append("image", image);

  const response = await axiosInstance.post(
    "http://localhost:3000/api/user/upload-image",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export default uploadImage;

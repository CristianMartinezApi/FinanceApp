import { storage } from "../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Faz upload do avatar e retorna a URL
export const uploadAvatar = async (uid, file) => {
  if (!file) throw new Error("Arquivo não selecionado");
  const avatarRef = ref(storage, `avatars/${uid}`);
  await uploadBytes(avatarRef, file);
  return await getDownloadURL(avatarRef);
};

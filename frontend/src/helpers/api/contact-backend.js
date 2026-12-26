import api from "../../utils/api-utils.js";
import * as url from "../url-backend/contact-backend-url.js";

export const apiSendContact = ({ data }) => api.post(url.URL_CONTACT, data);

import { Alert, Linking } from "react-native"

export const SITE_URL = "https://www.hamboimindcare.com"
export const WELLNESS_URL = SITE_URL + "/features"
export const RESOURCES_URL = SITE_URL + "/resources"
export const PRIVACY_URL = SITE_URL + "/privacy"
export const READING_URL = SITE_URL + "/#reading"

export const emergencyContacts = [
  { name: "Nigeria national emergency", phone: "112", hours: "Emergency only", source: "https://www.ncc.gov.ng/about/servicom-charter/departmental-charters/special-duties-department-charter?page=3" },
  { name: "Lagos emergency", phone: "767", hours: "Emergency only (Lagos)", source: "https://lagosstate.gov.ng/connect" },
]

export const supportContacts = [
  { name: "Mentally Aware Nigeria Initiative (MANI)", phone: "0809 111 6264", hours: "Check current hours", source: "https://mentallyaware.org/resource-centre/" },
  { name: "Lagos Lifeline", phone: "0700 000 6463", hours: "Check current hours", source: "https://www.lagosstate.gov.ng/news/Health%20Services/view/6722bfa71415802f26321399" },
  { name: "SURPIN – contacts listed by MANI", phone: "09080217555", hours: "Check current hours", source: "https://mentallyaware.org/resource-centre/" },
]

export async function openExternalLink(url) {
  try {
    if (!url.startsWith("https://")) throw new Error("Invalid link")
    await Linking.openURL(url)
  } catch {
    Alert.alert("Could not open the link", "Please open " + url + " in your browser.")
  }
}

export async function openPhone(phone) {
  const number = phone.replace(/[^\d+]/g, "")
  try {
    if (!/^\+?\d+$/.test(number)) throw new Error("Invalid number")
    await Linking.openURL("tel:" + number)
  } catch {
    Alert.alert("Could not open the phone dialler", "Dial " + phone + " manually. In immediate danger, seek local emergency assistance or go to the nearest emergency department.")
  }
}

package com.ksr.crave_lab_backend.util;

// Normalizes a customer-entered Sri Lankan mobile number to E.164 (see PRD
// 4.2) - the frontend only collects the 9 local digits and prepends "+94"
// before sending, but this also accepts a leading "0" or "+94" defensively
// in case a caller sends the full number.
public class PhoneNumberUtil {

    public static final String E164_PATTERN = "^\\+947[01245678](?!(\\d)\\1{6})\\d{7}$";

    private PhoneNumberUtil() {
    }

    public static String toE164(String rawPhone) {
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.startsWith("94")) {
            digits = digits.substring(2);
        } else if (digits.startsWith("0")) {
            digits = digits.substring(1);
        }
        return "+94" + digits;
    }
}

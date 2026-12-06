import { site } from "./site";

interface TestDriveNotificationPayload {
  name: string;
  email: string;
  phone: string;
  vehicleName: string;
  date: string;
  time: string;
  notes?: string;
  reference: string;
}

interface EnquiryNotificationPayload {
  name: string;
  email: string;
  phone?: string;
  vehicleName?: string;
  message: string;
  reference: string;
}

interface ContactNotificationPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
  reference: string;
}

interface ReservationNotificationPayload {
  name: string;
  email: string;
  phone: string;
  vehicleName: string;
  amount: number;
  reference: string;
  provider: string;
}

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || "Acceleron Autos <onboarding@resend.dev>";
const STAFF_EMAIL = process.env.STAFF_ALERT_EMAIL || "admin@acceleronautos.com";

async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string | string[];
  subject: string;
  html: string;
}) {
  if (!RESEND_API_KEY) {
    console.log(
      `\n✉️ [EMAIL NOTIFICATION SIMULATION] (Set RESEND_API_KEY to send real emails)\n` +
        `To: ${Array.isArray(to) ? to.join(", ") : to}\n` +
        `Subject: ${subject}\n` +
        `-----------------------------------------------------\n` +
        html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() +
        `\n-----------------------------------------------------\n`,
    );
    return { ok: true, simulated: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to,
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Resend email delivery failed:", err);
      return { ok: false, error: err };
    }

    const data = await res.json();
    return { ok: true, data };
  } catch (error) {
    console.error("Failed to deliver email via Resend:", error);
    return { ok: false, error };
  }
}

/**
 * Send customer booking confirmation & dealership staff alert.
 */
export async function notifyTestDriveBooking(data: TestDriveNotificationPayload) {
  // 1. Customer Confirmation
  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #171a1f; line-height: 1.6;">
      <div style="border-bottom: 2px solid #ff4d2e; padding-bottom: 16px; margin-bottom: 24px;">
        <h2 style="color: #ff4d2e; margin: 0;">Acceleron Autos</h2>
        <p style="color: #565b64; margin: 4px 0 0 0; font-size: 14px;">Performance & Premium Dealership · Manchester</p>
      </div>
      <h3 style="font-size: 20px; margin-top: 0;">Test Drive Confirmed, ${data.name}!</h3>
      <p>Thank you for choosing Acceleron Autos. Your test drive for the <strong>${data.vehicleName}</strong> has been received and scheduled.</p>
      <div style="background-color: #f5f4f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 0 0 8px 0;"><strong>Booking Reference:</strong> <span style="color: #ff4d2e; font-weight: bold;">${data.reference}</span></p>
        <p style="margin: 0 0 8px 0;"><strong>Date:</strong> ${data.date}</p>
        <p style="margin: 0 0 8px 0;"><strong>Time Slot:</strong> ${data.time}</p>
        <p style="margin: 0;"><strong>Location:</strong> ${site.address.line1}, ${site.address.line2}</p>
      </div>
      <p style="font-size: 14px; color: #565b64;">
        <strong>What to bring:</strong> Your valid driving licence (and National Insurance number or DVLA check code if you hold a UK photocard licence).
      </p>
      <p style="font-size: 14px; color: #565b64;">
        Need to change your booking? Call us at <a href="${site.phoneHref}" style="color: #ff4d2e;">${site.phoneDisplay}</a> or reply to this email.
      </p>
    </div>
  `;

  // 2. Staff Alert
  const staffHtml = `
    <div style="font-family: sans-serif; padding: 20px; line-height: 1.5;">
      <h3 style="color: #0e7a46; margin-top: 0;">🚗 New Test Drive Booking: ${data.reference}</h3>
      <p><strong>Vehicle:</strong> ${data.vehicleName}</p>
      <p><strong>Date & Time:</strong> ${data.date} @ ${data.time}</p>
      <p><strong>Customer:</strong> ${data.name}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Phone:</strong> ${data.phone}</p>
      ${data.notes ? `<p><strong>Customer Notes:</strong> ${data.notes}</p>` : ""}
      <p style="color: #666; font-size: 12px; margin-top: 20px;">Recorded automatically in Supabase test_drives table.</p>
    </div>
  `;

  await Promise.allSettled([
    sendEmail({
      to: data.email,
      subject: `Test Drive Booking Confirmed: ${data.vehicleName} (${data.reference})`,
      html: customerHtml,
    }),
    sendEmail({
      to: STAFF_EMAIL,
      subject: `[LEAD] Test Drive Booked: ${data.vehicleName} - ${data.name}`,
      html: staffHtml,
    }),
  ]);
}

/**
 * Send customer enquiry confirmation & dealership team notification.
 */
export async function notifyEnquiryLead(data: EnquiryNotificationPayload) {
  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #171a1f; line-height: 1.6;">
      <div style="border-bottom: 2px solid #ff4d2e; padding-bottom: 16px; margin-bottom: 24px;">
        <h2 style="color: #ff4d2e; margin: 0;">Acceleron Autos</h2>
      </div>
      <h3>Thanks for your enquiry, ${data.name}!</h3>
      <p>We have received your question regarding <strong>${data.vehicleName || "one of our vehicles"}</strong> (Ref: <strong>${data.reference}</strong>).</p>
      <div style="background-color: #f5f4f0; border-radius: 8px; padding: 14px; margin: 16px 0; font-style: italic;">
        "${data.message}"
      </div>
      <p>Our sales team will review the vehicle details and get back to you within 1 working hour.</p>
    </div>
  `;

  const staffHtml = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h3 style="color: #0b62b8; margin-top: 0;">📩 New Vehicle Enquiry (${data.reference})</h3>
      <p><strong>Vehicle:</strong> ${data.vehicleName || "General"}</p>
      <p><strong>Customer:</strong> ${data.name} (${data.email} · ${data.phone || "No phone"})</p>
      <p><strong>Message:</strong></p>
      <blockquote style="background: #f0f0f0; padding: 12px; border-left: 4px solid #0b62b8;">${data.message}</blockquote>
    </div>
  `;

  await Promise.allSettled([
    sendEmail({
      to: data.email,
      subject: `Enquiry Received: ${data.vehicleName || "Acceleron Autos"} (${data.reference})`,
      html: customerHtml,
    }),
    sendEmail({
      to: STAFF_EMAIL,
      subject: `[LEAD] Vehicle Enquiry from ${data.name}: ${data.vehicleName || "Stock"}`,
      html: staffHtml,
    }),
  ]);
}

/**
 * Send general contact form notifications.
 */
export async function notifyContactSubmission(data: ContactNotificationPayload) {
  const staffHtml = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h3 style="color: #ff4d2e; margin-top: 0;">💬 New Contact Message: ${data.topic}</h3>
      <p><strong>From:</strong> ${data.name} &lt;${data.email}&gt;</p>
      <p><strong>Topic:</strong> ${data.topic}</p>
      <p><strong>Reference:</strong> ${data.reference}</p>
      <blockquote style="background: #f7f7f7; padding: 12px; border-left: 4px solid #ff4d2e;">${data.message}</blockquote>
    </div>
  `;

  await sendEmail({
    to: STAFF_EMAIL,
    subject: `[CONTACT] ${data.topic} from ${data.name}`,
    html: staffHtml,
  });
}

/**
 * Send refundable deposit receipt to customer & alert dealership staff.
 */
export async function notifyReservationConfirmed(
  data: ReservationNotificationPayload,
) {
  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #171a1f; line-height: 1.6;">
      <div style="border-bottom: 2px solid #ff4d2e; padding-bottom: 16px; margin-bottom: 24px;">
        <h2 style="color: #ff4d2e; margin: 0;">Acceleron Autos</h2>
        <p style="color: #565b64; margin: 4px 0 0 0; font-size: 14px;">Vehicle Reservation Receipt · Manchester</p>
      </div>
      <h3 style="font-size: 20px; margin-top: 0;">Vehicle Reserved, ${data.name}!</h3>
      <p>Your £${data.amount} refundable deposit has been confirmed. The <strong>${data.vehicleName}</strong> is now held exclusively for you for 48 hours.</p>
      <div style="background-color: #f5f4f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
        <p style="margin: 0 0 8px 0;"><strong>Reservation Reference:</strong> <span style="color: #ff4d2e; font-weight: bold;">${data.reference}</span></p>
        <p style="margin: 0 0 8px 0;"><strong>Deposit Paid:</strong> £${data.amount} (100% refundable)</p>
        <p style="margin: 0 0 8px 0;"><strong>Payment Method:</strong> ${data.provider}</p>
        <p style="margin: 0;"><strong>Showroom:</strong> ${site.address.line1}, ${site.address.line2}</p>
      </div>
      <p style="font-size: 14px; color: #565b64;">
        Changed your mind? Your deposit is fully refundable if you choose not to proceed after inspecting or test-driving the vehicle. Call us on <a href="${site.phoneHref}" style="color: #ff4d2e;">${site.phoneDisplay}</a>.
      </p>
    </div>
  `;

  const staffHtml = `
    <div style="font-family: sans-serif; padding: 20px; line-height: 1.5;">
      <h3 style="color: #0e7a46; margin-top: 0;">💳 Reservation Deposit Confirmed: ${data.reference}</h3>
      <p><strong>Vehicle:</strong> ${data.vehicleName} (Status automatically set to <em>reserved</em>)</p>
      <p><strong>Deposit:</strong> £${data.amount} via ${data.provider}</p>
      <p><strong>Customer:</strong> ${data.name} (${data.email} · ${data.phone})</p>
    </div>
  `;

  await Promise.allSettled([
    sendEmail({
      to: data.email,
      subject: `Reservation Confirmed: ${data.vehicleName} (${data.reference})`,
      html: customerHtml,
    }),
    sendEmail({
      to: STAFF_EMAIL,
      subject: `[RESERVATION] £${data.amount} deposit on ${data.vehicleName} - ${data.name}`,
      html: staffHtml,
    }),
  ]);
}


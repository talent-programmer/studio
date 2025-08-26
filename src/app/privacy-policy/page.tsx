import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Privacy Policy"
        description="Last updated: July 26, 2024"
      />
      <Card>
        <CardContent className="pt-6">
          <div className="prose max-w-none dark:prose-invert">
            <h2>1. Introduction</h2>
            <p>
              Welcome to Faith Unite. We are committed to protecting your
              privacy. This Privacy Policy explains how we collect, use,
              disclose, and safeguard your information when you use our
              application.
            </p>

            <h2>2. Information We Collect</h2>
            <p>
              We may collect personal information that you provide to us, such
              as your name, email address, phone number, and mailing address when
              you register for an account, make a donation, or volunteer for an
              event.
            </p>

            <h2>3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Create and manage your account.</li>
              <li>Process your donations and volunteer sign-ups.</li>
              <li>Communicate with you about events and announcements.</li>
              <li>Improve our application and services.</li>
            </ul>

            <h2>4. Sharing Your Information</h2>
            <p>
              We do not sell, trade, or otherwise transfer your personally
              identifiable information to outside parties. This does not
              include trusted third parties who assist us in operating our
              application, so long as those parties agree to keep this
              information confidential.
            </p>

            <h2>5. Data Security</h2>
            <p>
              We implement a variety of security measures to maintain the safety
              of your personal information. Your personal information is
              contained behind secured networks and is only accessible by a
              limited number of persons who have special access rights to such
              systems.
            </p>

            <h2>6. Your Consent</h2>
            <p>By using our app, you consent to our privacy policy.</p>

            <h2>7. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at support@faithunite.com.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

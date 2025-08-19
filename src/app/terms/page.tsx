import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfUsePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Terms of Use"
        description="Last updated: July 25, 2024"
      />
      <Card>
        <CardContent className="pt-6">
            <div className="prose max-w-none dark:prose-invert">
                <h2>1. Introduction</h2>
                <p>Welcome to Faith Unite. By accessing or using our application, you agree to be bound by these Terms of Use and our Privacy Policy. If you do not agree with any part of these terms, you must not use our services.</p>
                
                <h2>2. Use of Service</h2>
                <p>Faith Unite grants you a limited, non-exclusive, non-transferable, revocable license to use the application for your church's internal management purposes, subject to your compliance with these Terms.</p>
                <ul>
                    <li>You are responsible for maintaining the confidentiality of your account information.</li>
                    <li>You agree not to use the service for any illegal or unauthorized purpose.</li>
                    <li>You must not, in the use of the Service, violate any laws in your jurisdiction.</li>
                </ul>

                <h2>3. User Content</h2>
                <p>You retain all rights to any data, information, or material you upload or post to the Service ("User Content"). You grant Faith Unite a worldwide, non-exclusive, royalty-free license to use, reproduce, and display the User Content solely as necessary to provide the Service to you.</p>

                <h2>4. Subscription and Payment</h2>
                <p>Our service is billed on a subscription basis. You will be billed in advance on a recurring, periodic basis. All payments are non-refundable.</p>

                <h2>5. Termination</h2>
                <p>We may terminate or suspend your access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>

                <h2>6. Changes to Terms</h2>
                <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide at least 30 days' notice before any new terms take effect.</p>

                <h2>7. Contact Us</h2>
                <p>If you have any questions about these Terms, please contact us at support@faithunite.com.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function contactView() {

    return `
        <section class="support-page">

            <div class="support-heading">

                <span>WE ARE HERE TO HELP</span>

                <h1>Contact Customer Service</h1>

                <p>
                    Need assistance with your reservation?
                    Find out how to get in touch with us.
                </p>

            </div>

            <div class="support-grid">

                <!-- Email support -->

                <div class="support-card contact-card">

                    <div class="contact-icon">
                        &#9993;
                    </div>

                    <h2>Email Support</h2>

                    <p>
                        Contact customer service for general enquiries,
                        reservation changes and cancellation requests.
                    </p>

                    <p class="contact-value">
                        Support email not yet configured
                    </p>

                </div>


                <!-- Telephone support -->

                <div class="support-card contact-card">

                    <div class="contact-icon">
                        &#9742;
                    </div>

                    <h2>Telephone Support</h2>

                    <p>
                        Speak with customer service for assistance
                        with your hotel reservation.
                    </p>

                    <p class="contact-value">
                        Telephone number not yet configured
                    </p>

                </div>

            </div>


            <!-- Important information -->

            <div class="support-card">

                <h2>Before Contacting Us</h2>

                <p>
                    To help us identify your reservation,
                    please have the following information ready:
                </p>

                <ul>
                    <li>Your booking reference</li>
                    <li>Your full name</li>
                    <li>The email address used for booking</li>
                    <li>Your hotel name</li>
                    <li>Your check-in and check-out dates</li>
                </ul>

            </div>

        </section>
    `;
}
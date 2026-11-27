/*
 * ABOUT US VIEW
 * Generates the About Us page, which introduces the hotel
 * reservation system, explains its mission and presents
 * the services available to customers.
 */

export default function aboutView() {

    // Generate the HTML structure of the About Us page.
    return `
        <section class="support-page">

            <!-- Page heading and introductory message. -->
            <div class="support-heading">
                <span>GET TO KNOW US</span>
                <h1>About Us</h1>
                <p>Your journey begins with the perfect stay.</p>
            </div>

            <!-- Main container for information about the reservation system. -->
            <div class="support-card">

                <!-- Introduce the hotel reservation system and its purpose. -->
                <h2>Welcome to Hotel Reservation</h2>

                <p>
                    Our hotel reservation system is designed to make
                    finding and booking accommodation simple and convenient.
                </p>

                <!-- Explain the mission and objectives of the system. -->
                <h2>Our Mission</h2>

                <p>
                    Our mission is to provide customers with an easy way
                    to discover hotels, compare rooms, view prices and
                    make reservations without creating an account.
                </p>

                <!-- Present the main features and services offered to customers. -->
                <h2>What We Offer</h2>

                <!-- Display the available system features in an unordered list. -->
                <ul>
                    <li>Hotel search and filtering</li>
                    <li>Detailed hotel information</li>
                    <li>Room selection and pricing</li>
                    <li>Simple online reservations</li>
                    <li>Booking reference and reservation tracking</li>
                </ul>

                <!-- Direct customers to the hotel listing page
                     to explore available hotels. -->
                <a href="/hotels" class="support-btn">
                    Explore Hotels &rarr;
                </a>

            </div>

        </section>
    `;
}
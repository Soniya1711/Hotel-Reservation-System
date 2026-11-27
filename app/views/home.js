/*
 * HOME PAGE VIEW
 * Generates the HTML content for the website's homepage.
 * Displays a welcome message and a call-to-action button
 * that allows visitors to explore available hotels.
 */

export default function homeView(){

    return`

    <!-- Main hero section of the homepage -->
    <section class="hero">

    <!-- Container for the homepage heading, description and button -->
      <div class="hero-content">
         
  
        <!-- Main welcome heading -->
        <h1>Your Perfect Stay Begins Here</h1>
        <!-- Short description introducing the website --
        <p> Discover exceptional hotels, explore comfortable
                    rooms and reserve your next stay with ease.</p>

         <!-- Navigation link to the hotel listing page -->
          <a href="/hotels" class="hero-button">Explore Hotels</a>
      </div>
    </section>

    <!-- Why Book With Us section -->

        <section class="why-book-section">

            <div class="why-book-heading">

                <span>THE BETTER WAY TO BOOK</span>

                <h2>Why Book With Us?</h2>

                <p>
                    Everything you need for a simple and enjoyable
                    reservation experience.
                </p>

            </div>


            <div class="why-book-grid">

                <!-- Hotel selection -->

                <div class="why-book-card">

                    <div class="why-book-icon">
                        <svg viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="1.5">

                            <rect x="4" y="3" width="16"
                                  height="18" rx="2"/>

                            <path d="M9 21v-5h6v5
                                     M8 7h1 M15 7h1
                                     M8 11h1 M15 11h1"/>

                        </svg>
                    </div>

                    <h3>Discover Exceptional Hotels</h3>

                    <p>
                        Explore hotels and find accommodation
                        that suits your preferences.
                    </p>

                </div>


                <!-- Easy booking -->

                <div class="why-book-card">

                    <div class="why-book-icon">

                        <svg viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="1.5">

                            <rect x="3" y="5" width="18"
                                  height="16" rx="2"/>

                            <path d="M16 3v4 M8 3v4 M3 10h18
                                     M8 15l3 3 5-5"/>

                        </svg>

                    </div>

                    <h3>Easy Reservations</h3>

                    <p>
                        Reserve your room in a few simple steps
                        without creating an account.
                    </p>

                </div>


                <!-- Pricing information -->

                <div class="why-book-card">

                    <div class="why-book-icon">

                        <svg viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="1.5">

                            <rect x="3" y="5" width="18"
                                  height="15" rx="2"/>

                            <path d="M3 9h18 M15 13h6 M15 17h6"/>

                        </svg>

                    </div>

                    <h3>Transparent Pricing</h3>

                    <p>
                        View room prices and your total reservation
                        cost before completing your booking.
                    </p>

                </div>


                <!-- Customer support -->

                <div class="why-book-card">

                    <div class="why-book-icon">

                        <svg viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="1.5">

                            <path d="M3 14v-3a9 9 0 0 1 18 0v3"/>

                            <rect x="3" y="12" width="4"
                                  height="7" rx="2"/>

                            <rect x="17" y="12" width="4"
                                  height="7" rx="2"/>

                            <path d="M19 19c0 2-3 3-7 3"/>

                        </svg>

                    </div>

                    <h3>Customer Support</h3>

                    <p>
                        Find helpful information and assistance
                        with your reservation.
                    </p>

                </div>

            </div>

        </section>

    `;

}
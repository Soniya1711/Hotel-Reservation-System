export default function faqView() {

    return `
        <section class="support-page">

            <div class="support-heading">

                <span>HELP CENTRE</span>

                <h1>Frequently Asked Questions</h1>

                <p>
                    Find answers to common questions about hotels,
                    rooms and reservations.
                </p>

            </div>


            <!-- Booking questions -->

            <div class="support-card faq-section">

                <h2>Making a Reservation</h2>

                <details>

                    <summary>
                        How do I book a hotel room?
                    </summary>

                    <p>
                        Visit the Hotels page, select your preferred
                        hotel, view its rooms and click Book Now.
                        Complete your personal information and
                        select your check-in and check-out dates.
                    </p>

                </details>

                <details>

                    <summary>
                        Do I need an account to make a reservation?
                    </summary>

                    <p>
                        No. Customers can explore hotels and make
                        reservations without creating an account.
                    </p>

                </details>

                <details>

                    <summary>
                        How is my reservation price calculated?
                    </summary>

                    <p>
                        Your total reservation price is calculated
                        by multiplying the room price per night
                        by the number of nights selected.
                    </p>

                </details>

                <details>

                    <summary>
                        How do I know if a room is available?
                    </summary>

                    <p>
                        You can view the room availability on the
                        Rooms page. The system also checks whether
                        the room is available for your selected
                        reservation dates before accepting your booking.
                    </p>

                </details>

            </div>


            <!-- Managing reservations -->

            <div class="support-card faq-section">

                <h2>Managing Your Reservation</h2>

                <details>

                    <summary>
                        Where can I find my booking reference?
                    </summary>

                    <p>
                        Your unique booking reference is displayed
                        on the confirmation page after submitting
                        your reservation. Please save it for
                        future reference.
                    </p>

                </details>

                <details>

                    <summary>
                        How can I view my reservation?
                    </summary>

                    <p>
                        Visit the Manage Your Trips page and enter
                        your booking reference and the email
                        address used when making your reservation.
                    </p>

                </details>

                <details>

                    <summary>
                        Can I change my reservation?
                    </summary>

                    <p>
                        Reservation changes are handled by hotel
                        staff or administrators, subject to
                        room availability and booking conditions.
                    </p>

                </details>

                <details>

                    <summary>
                        Can I cancel my reservation?
                    </summary>

                    <p>
                        Cancellation requests are handled by
                        hotel staff or administrators.
                        Have your booking reference ready
                        when requesting a cancellation.
                    </p>

                </details>

            </div>


            <!-- Booking status questions -->

            <div class="support-card faq-section">

                <h2>Understanding Your Booking Status</h2>

                <details>

                    <summary>
                        What does Pending mean?
                    </summary>

                    <p>
                        Your reservation has been submitted
                        successfully and is awaiting confirmation
                        from hotel staff.
                    </p>

                </details>

                <details>

                    <summary>
                        What does Confirmed mean?
                    </summary>

                    <p>
                        Your reservation has been approved
                        by hotel staff.
                    </p>

                </details>

                <details>

                    <summary>
                        What does Cancelled mean?
                    </summary>

                    <p>
                        Your reservation has been cancelled
                        and is no longer active.
                    </p>

                </details>

                <details>

                    <summary>
                        What does Completed mean?
                    </summary>

                    <p>
                        Your reservation has been marked
                        as completed after your stay.
                    </p>

                </details>

            </div>

        </section>
    `;
}
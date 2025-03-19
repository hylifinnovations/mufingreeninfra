/*
    Hangout Theme Scripts
*/

(function ($) {
    "use strict";

    $(window).on('load', function () {
        $('body').addClass('loaded');
    });

    /*=========================================================================
            Sticky Header
    =========================================================================*/
    $(function () {
        var header = $("#header"),
            yOffset = 0,
            triggerPoint = 100;
        $(window).on('scroll', function () {
            yOffset = $(window).scrollTop();

            if (yOffset >= triggerPoint) {
                header.removeClass("animated fadeIn");
                header.addClass("navbar-fixed-top animated fadeInDown");
            } else {
                header.removeClass("navbar-fixed-top animated fadeInDown");
                header.addClass("animated fadeIn");
            }

        });
    });

    /*=========================================================================
        Main Slider
    =========================================================================*/
    $('#main-slider').owlCarousel({
        loop: true,
        autoplay: true,
        smartSpeed: 500,
        items: 1,
        nav: true,
        navText: ['<i class="arrow_carrot-left"></i>', '<i class="arrow_carrot-right"></i>']
    });

    $("#main-slider").on("translate.owl.carousel", function () {
        $(".main_slide .slider_content h3").removeClass("animated fadeInUp").css("opacity", "0");
        $(".main_slide .slider_content h1").removeClass("animated fadeInUp").css("opacity", "0");
        $(".main_slide .slider_content p, .main_slide .slider_content .default_btn").removeClass("animated fadeInUp").css("opacity", "0");
    });

    $("#main-slider").on("translated.owl.carousel", function () {
        $(".main_slide .slider_content h3").addClass("animated fadeInUp").css("opacity", "1");
        $(".main_slide .slider_content h1").addClass("animated fadeInUp").css("opacity", "1");
        $(".main_slide .slider_content p, .main_slide .slider_content .default_btn").addClass("animated fadeInUp").css("opacity", "1");
    });


    /*=========================================================================
            Mobile Menu
    =========================================================================*/
    $(function () {
        $('#mainmenu').slicknav({
            prependTo: '.navbar-right',
            label: '',
            allowParentLinks: true
        });
    });


    $(document).ready(function () {
        // Apply default filter on page load
        $(".gallery_items").isotope({
            filter: '.digging', // Apply the 'digging' filter by default
            itemSelector: '.single_item',
            layoutMode: 'masonry',
        });

        // Add click event handler for filter options
        $('.gallery_filter li').on('click', function () {
            $(".gallery_filter li").removeClass("active");
            $(this).addClass("active");

            var selector = $(this).attr('data-filter');
            $(".gallery_items").isotope({
                filter: selector,
                animationOptions: {
                    duration: 750,
                    easing: 'linear',
                    queue: false,
                }
            });
            return false;
        });
    });


    /*=========================================================================
            Initialize smoothscroll plugin
    =========================================================================*/
    smoothScroll.init({
        offset: 60
    });


    /*=========================================================================
            Testimonial Carousel
    =========================================================================*/
    $('#testimonial_carousel').owlCarousel({
        loop: true,
        autoplay: true,
        smartSpeed: 500,
        items: 1,
        nav: false
    });


    /*=========================================================================
            Sponsor Carousel
    =========================================================================*/
    $('#sponsor_carousel').imagesLoaded(function () {
        $('#sponsor_carousel').owlCarousel({
            loop: true,
            margin: 10,
            autoplay: true,
            smartSpeed: 500,
            nav: false,
            dots: false,
            responsive: true,
            responsive: {
                0: {
                    items: 2
                },
                480: {
                    items: 3,
                },
                768: {
                    items: 6,
                }
            }
        });
    });

    /*=========================================================================
            Active venobox
    =========================================================================*/
    $('.img_popup').venobox({
        numeratio: true,
        infinigall: true
    });

    /*=========================================================================
      Scroll To Top
    =========================================================================*/
    $(window).on('scroll', function () {
        if ($(this).scrollTop() > 100) {
            $('#scroll-to-top').fadeIn();
        } else {
            $('#scroll-to-top').fadeOut();
        }
    });

    /*=========================================================================
           MAILCHIMP
    =========================================================================*/

    if ($('.subscribe_form').length > 0) {
        /*  MAILCHIMP  */
        $('.subscribe_form').ajaxChimp({
            language: 'es',
            callback: mailchimpCallback,
            url: "//alexatheme.us14.list-manage.com/subscribe/post?u=48e55a88ece7641124b31a029&amp;id=361ec5b369"
        });
    }

    function mailchimpCallback(resp) {
        if (resp.result === 'success') {
            $('#subscribe-result').addClass('subs-result');
            $('.subscription-success').text(resp.msg).fadeIn();
            $('.subscription-error').fadeOut();

        } else if (resp.result === 'error') {
            $('#subscribe-result').addClass('subs-result');
            $('.subscription-error').text(resp.msg).fadeIn();
        }
    }
    $.ajaxChimp.translations.es = {
        'submit': 'Submitting...',
        0: 'We have sent you a confirmation email',
        1: 'Please enter your email',
        2: 'An email address must contain a single @',
        3: 'The domain portion of the email address is invalid (the portion after the @: )',
        4: 'The username portion of the email address is invalid (the portion before the @: )',
        5: 'This email address looks fake or invalid. Please enter a real email address'
    };

})(jQuery);

/*=============================================================
        Project
=============================================================*/

const initSlider = () => {
    const imageList = document.querySelector(".slider-wrapper .image-list");
    const slideButtons = document.querySelectorAll(".slider-wrapper .slide-button");
    const sliderScrollbar = document.querySelector(".container-project .slider-scrollbar");
    const scrollbarThumb = sliderScrollbar.querySelector(".scrollbar-thumb");
    const maxScrollLeft = imageList.scrollWidth - imageList.clientWidth;
    const scrollAmount = 1; // Adjust the scroll speed as needed

    let autoScrollInterval = null;

    // Handle scrollbar thumb drag
    scrollbarThumb.addEventListener("mousedown", (e) => {
        const startX = e.clientX;
        const thumbPosition = scrollbarThumb.offsetLeft;
        const maxThumbPosition = sliderScrollbar.getBoundingClientRect().width - scrollbarThumb.offsetWidth;

        const handleMouseMove = (e) => {
            const deltaX = e.clientX - startX;
            const newThumbPosition = thumbPosition + deltaX;

            const boundedPosition = Math.max(0, Math.min(maxThumbPosition, newThumbPosition));
            const scrollPosition = (boundedPosition / maxThumbPosition) * maxScrollLeft;

            scrollbarThumb.style.left = `${boundedPosition}px`;
            imageList.scrollLeft = scrollPosition;
        }

        const handleMouseUp = () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        }

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
    });

    // Slide images according to the slide button clicks
    slideButtons.forEach(button => {
        button.addEventListener("click", () => {
            const direction = button.id === "prev-slide" ? -1 : 1;
            const scrollAmount = imageList.clientWidth * direction;
            imageList.scrollBy({ left: scrollAmount, behavior: "smooth" });
        });
    });

    // Show or hide slide buttons based on scroll position
    const handleSlideButtons = () => {
        slideButtons[0].style.display = imageList.scrollLeft <= 0 ? "none" : "flex";
        slideButtons[1].style.display = imageList.scrollLeft >= maxScrollLeft ? "none" : "flex";
    }

    // Update scrollbar thumb position based on image scroll
    const updateScrollThumbPosition = () => {
        const scrollPosition = imageList.scrollLeft;
        const thumbPosition = (scrollPosition / maxScrollLeft) * (sliderScrollbar.clientWidth - scrollbarThumb.offsetWidth);
        scrollbarThumb.style.left = `${thumbPosition}px`;
    }

    // Call these two functions when image list scrolls
    imageList.addEventListener("scroll", () => {
        updateScrollThumbPosition();
        handleSlideButtons();
    });
};

window.addEventListener("resize", initSlider);
window.addEventListener("load", initSlider);


document.addEventListener("DOMContentLoaded", function () {
    let slides = document.querySelectorAll(".fade_slide");
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.remove("active");
            if (i === index) {
                slide.classList.add("active");
            }
        });
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }

    // Initial display
    showSlide(currentSlide);

    // Change slide every 5 seconds (adjust timing as needed)
    setInterval(nextSlide, 5000);
});

function initMap() {
    var indiaBounds = {
        north: 37.5,
        south: 6.5,
        east: 97.5,
        west: 68.5
    };

    var map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: 20.5937, lng: 78.9629 },  // Center of India
        zoom: 5,  // Adjust zoom for proper display of India
        restriction: {
            latLngBounds: indiaBounds,
            strictBounds: true  // Ensure map can't go outside the defined bounds
        }
    });
}

// =====Project slider=====//
document.addEventListener("DOMContentLoaded", function () {
    const swiper = new Swiper(".project-slider", {
        loop: true, // Infinite loop
        autoplay: {
            delay: 3000, // 3-second delay
            disableOnInteraction: false,
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },
        slidesPerView: 1, // Show 1 slide at a time
        spaceBetween: 30, // Space between slides
        breakpoints: {
            768: {
                slidesPerView: 2, // Show 2 slides on tablets
            },
            1024: {
                slidesPerView: 3, // Show 3 slides on desktops
            },
        },
    });
});
//====project slider end====//


// =============================Chat box===============//

// function toggleChatBox() {
//     var chatContainer = document.getElementById('chat-container');
//     var chatIcon = document.getElementById('chat-icon');

//     chatContainer.classList.toggle('hidden');
//     chatIcon.classList.toggle('hidden'); // Toggle visibility of chat icon

//     if (!chatContainer.classList.contains('hidden')) {
//         var defaultMessage = "<b>Welcome to Mufin Green Infra Ltd. How can I help you today?</b><br>";
//         defaultMessage += "<b>Please select one of the following options:</b><br>";
//         defaultMessage += "<div class='options-grid'>";
//         defaultMessage += "<button onclick='getOptionDetails(0)'><b>Our services</b></button>";
//         defaultMessage += "<button onclick='getOptionDetails(1)'><b>Our projects</b></button>";
//         defaultMessage += "<button onclick='getOptionDetails(2)'><b>Our contact info</b></button>";
//         defaultMessage += "<button onclick='getOptionDetails(3)'><b>Who we are</b></button>";
//         defaultMessage += "</div>";

//         appendMessage('bot', defaultMessage);
//     }
// }

// function sendMessage() {
//     var userInput = document.getElementById('user-input').value;
//     appendMessage('user', userInput);
//     document.getElementById('user-input').value = '';
//     getResponse(userInput);
// }

// function appendMessage(sender, message) {
//     var chatBox = document.getElementById('chat-box');
//     var messageDiv = document.createElement('div');
//     var messageClass = sender === 'user' ? 'user-message' : 'bot-message'; // Determine message class based on sender
//     messageDiv.classList.add('message', messageClass);
//     messageDiv.innerHTML = "<hr>" + message + "<hr>"; // Add lines above and below the message
//     chatBox.appendChild(messageDiv);
//     chatBox.scrollTop = chatBox.scrollHeight;
// }

// function displayOptions() {
//     var options = [
//         "<b>About our services</b>",
//         "<b>Our projects</b>",
//         "<b>Our contact info</b>",
//         "<b>Who we are</b>"
//     ];

//     var optionsGrid = "<div class='options-grid'>";
//     options.forEach(function (option, index) {
//         optionsGrid += "<div class='option' onclick='getOptionDetails(" + index + ")'>" + option + "</div>";
//     });
//     optionsGrid += "</div>";

//     appendMessage('bot', optionsGrid);
// }

// function displayServices() {
//     var servicesList = `
//         <b>CHARGING INFRA</b><br>
//         Complete charging infrastructure solutions for seamless, reliable charging.<br>
//         <a href="charging-infra-service.html" target="_blank">Read More</a><br><br>
//         <b>POWER CHARGING INFRA (SUBSTATION)</b><br>
//         Substation infrastructure expertise for reliable power charging.<br>
//         <a href="power-charging(substation).html" target="_blank">Read More</a><br><br>
//         <b>CHARGE POINT OPERATOR</b><br>
//         To ensure adequate infrastructure to support the growing fleet of electric vehicles.<br>
//         <a href="charge-point-operator.html" target="_blank">Read More</a><br><br>
//         <b>OPERATION AND MAINTENANCE</b><br>
//         To ensure the smooth functioning and longevity of the charging stations.<br>
//         <a href="operation-and-maintenance.html" target="_blank">Read More</a><br><br>
//         <b>MANUFACTURING OF CHARGES</b><br>
//         Assembly of power modules, control units, connectors, and enclosures.<br>
//         <a href="manufacturing-of-chargers.html" target="_blank">Read More</a><br><br>
//     `;
//     appendMessage('bot', servicesList);
//     setTimeout(function () {
//         displayOptions(); // Display options again after showing services
//     }, 500);
// }

// function displayProjects() {
//     var projectsInfo = `
//        <b>Completed Projects:</b><br>
//         - Burarai 1 & 2<br>
//         - Panchkula, Karnal, Haryana<br>
//         - Orissa<br>
//         - Rohini<br><br>
//       <b>Projects in Progress:</b><br>
//         - Surat<br>
//         - Hyderabad<br>
//         <br>
//         We have completed more than 6 projects in various locations and have ongoing projects in other areas. We are eagerly waiting to work for you. Feel free to reach us!<br>
//         <a href="contact-us.html" target="_blank">Contact Us</a>
//     `;
//     appendMessage('bot', projectsInfo);
//     setTimeout(function () {
//         displayOptions(); // Display options again after showing projects
//     }, 500);
// }

// function displayWhoWeAre() {
//     var whoWeAreInfo = `
//         Founded as a subsidiary of a Listed Company, Mufin Green Infra specializes in providing turnkey project solutions for EV Charging Infrastructure nationwide. With a focus on operation and maintenance, we have successfully executed over 15 EPC contracts across India, specifically catering to EV bus charging needs. Managed by veterans boasting 89+ years of combined experience across diverse technical, management, and finance backgrounds, we are backed by Mufin finance and experts from OnEv Engineering. Our core services include engineering, procurement, and construction, as well as operation and maintenance services, charge point operator services, and manufacturing electric vehicle chargers. We address key industry challenges such as inadequate charging infrastructure, limited OEM diversification, and the scarcity of technical expertise by providing tailored solutions and comprehensive support, all under one roof.
//     `;
//     appendMessage('bot', whoWeAreInfo);
//     setTimeout(function () {
//         displayOptions(); // Display options again after showing "Who we are"
//     }, 500);
// }

// function displayContactInfo() {
//     var contactInfo = `
//         <b>Address:</b> 202, 2nd Floor, Best Sky Tower, Netaji Subhah Place, Pitampura, New Delhi-110034<br>
//         <b>Email:</b> <a href="mailto:info@mufingreeninfra.com">info@mufingreeninfra.com</a><br>
//         <b>Contact No:</b> <a href="tel:+91--------">+91 ---- --- ---</a>
//     `;
//     appendMessage('bot', contactInfo);
//     setTimeout(function () {
//         displayOptions(); // Display options again after showing contact info
//     }, 500);
// }

// function getOptionDetails(optionIndex) {
//     if (optionIndex === 0) { // "About our services" option
//         displayServices();
//     } else if (optionIndex === 1) { // "Our projects" option
//         displayProjects();
//     } else if (optionIndex === 2) { // "Our contact info" option
//         displayContactInfo();
//     } else if (optionIndex === 3) { // "Who we are" option
//         displayWhoWeAre();
//     } else {
//         // Handle other options if needed
//     }
// }

// function getResponse(question) {
//     // Predefined questions and answers
//     var predefinedQAs = {
//         'hi': displayOptions,
//         'hello': displayOptions,
//         'hy': displayOptions,
//         'hie': displayOptions,
//         'hlo': displayOptions,
//         'About Our Service': displayServices,
//         'Our Projects': displayProjects,
//         'Our Contact Info': displayContactInfo,
//         'Who We are': displayWhoWeAre,
//         // Add more predefined greetings and responses as needed
//         'how are you': 'I am just a virtual assistant, but thank you for asking!',
//         'bye': 'Goodbye! Have a great day!'
//         // Add more predefined Q&A pairs as needed
//     };

//     // Check if the question has a predefined answer
//     var response = predefinedQAs[question.toLowerCase()];
//     if (response) {
//         setTimeout(function () {
//             if (typeof response === 'function') {
//                 response(); // If response is a function, call it
//             } else {
//                 appendMessage('bot', response);
//             }
//         }, 500);
//     } else {
//         // Default response if question is not predefined
//         setTimeout(function () {
//             appendMessage('bot', "I'm sorry, I didn't understand that.");
//         }, 500);
//     }
// }

// function appendMessage(sender, message) {
//     var chatBox = document.getElementById('chat-box');
//     var messageDiv = document.createElement('div');
//     var messageClass = sender === 'user' ? 'user-message' : 'bot-message'; // Determine message class based on sender
//     messageDiv.classList.add('message', messageClass);
//     messageDiv.innerHTML = message;
//     chatBox.appendChild(messageDiv);
//     chatBox.scrollTop = chatBox.scrollHeight;
// }

// function appendMessage(sender, message) {
//     var chatBox = document.getElementById('chat-box');
//     var messageDiv = document.createElement('div');
//     messageDiv.classList.add('message', sender);
//     messageDiv.innerHTML = "<hr>" + message + "<hr>"; // Add lines above and below the message
//     chatBox.appendChild(messageDiv);
//     chatBox.scrollTop = chatBox.scrollHeight;
// }

// function closeChatBox() {
//     var chatContainer = document.getElementById("chat-container");
//     chatContainer.classList.add("hidden");
//     var chatIcon = document.getElementById('chat-icon');
//     chatIcon.classList.remove('hidden'); // Make the chat icon visible
// }


// ========================Script to populate modal with project details================//
$(document).ready(function () {
    $('.view-details-btn').on('click', function () {
        var title = $(this).data('title');
        var description = $(this).data('description');

        $('#projectTitle').text(title);
        $('#projectDescription').text(description);
    });
});



function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-target'));
  const speed = parseInt(element.getAttribute('data-speed')) || 50;
  let current = 0;
  const increment = Math.ceil(target / (2000 / speed));

  const update = () => {
    current += increment;
    if (current >= target) {
      element.textContent = target.toLocaleString();
      return;
    }
    element.textContent = current.toLocaleString();
    requestAnimationFrame(update);
  };

  update();
}

function handleIntersection(entries, observer) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counters = entry.target.querySelectorAll('.counter');
      counters.forEach(counter => animateCounter(counter));
      observer.unobserve(entry.target);
    }
  });
}

const observer = new IntersectionObserver(handleIntersection, {
  threshold: 0.3,
  rootMargin: '0px'
});

document.addEventListener('DOMContentLoaded', () => {
  const counterSections = document.querySelectorAll('.counter-card, footer');
  counterSections.forEach(section => observer.observe(section));
});

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  menu.classList.toggle('hidden');
}

function toggleMobileDropdown() {
  const dropdown = document.getElementById('mobile-dropdown');
  const arrow = document.getElementById('mobile-dropdown-arrow');
  dropdown.classList.toggle('hidden');
  arrow.style.transform = dropdown.classList.contains('hidden') ? '' : 'rotate(180deg)';
}

async function submitDonation() {
  const donorName = document.getElementById('donorName').value;
  const amount = document.getElementById('amount').value;
  const method = document.getElementById('method').value;
  const reference = document.getElementById('reference').value;
  const message = document.getElementById('message').value;
  const msgEl = document.getElementById('donation-message');

  if (!amount || parseFloat(amount) <= 0) {
    msgEl.className = 'text-center text-sm text-red-400';
    msgEl.textContent = 'Please enter a valid donation amount.';
    msgEl.classList.remove('hidden');
    return;
  }

  msgEl.className = 'text-center text-sm text-gray-400';
  msgEl.textContent = 'Processing your donation...';
  msgEl.classList.remove('hidden');

  try {
    const response = await fetch('/api/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ donorName, amount, method, reference, message })
    });

    const data = await response.json();

    if (data.success) {
      msgEl.className = 'text-center text-sm text-green-400';
      msgEl.textContent = 'Thank you for your generous donation! God bless you.';
      document.getElementById('donorName').value = '';
      document.getElementById('amount').value = '';
      document.getElementById('reference').value = '';
      document.getElementById('message').value = '';
    } else {
      msgEl.className = 'text-center text-sm text-red-400';
      msgEl.textContent = 'Something went wrong. Please try again.';
    }
  } catch (err) {
    msgEl.className = 'text-center text-sm text-red-400';
    msgEl.textContent = 'Network error. Please try again.';
  }

  msgEl.classList.remove('hidden');
}

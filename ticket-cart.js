(() => {
  const cart = document.querySelector('.ticket-cart-layout');
  if (!cart) return;

  const ticketOptions = Array.from(cart.querySelectorAll('.ticket-option'));
  const visitDate = document.getElementById('visitDate');
  const guestCount = document.getElementById('cartGuestCount');
  const subtotalOutput = document.getElementById('cartSubtotal');
  const discountOutput = document.getElementById('cartDiscount');
  const totalOutput = document.getElementById('cartTotal');
  const checkoutLink = document.getElementById('ticketCheckout');
  const status = document.getElementById('ticketCartStatus');
  const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  const formatPrice = (amount) => currency.format(amount);
  const readQuantity = (input) => {
    const quantity = Number.parseInt(input.value, 10);
    if (!Number.isFinite(quantity)) return 0;
    return Math.max(0, Math.min(Number(input.max), quantity));
  };

  const updateCart = () => {
    let subtotal = 0;
    let guests = 0;

    ticketOptions.forEach((option) => {
      const input = option.querySelector('[data-ticket-quantity]');
      const quantity = readQuantity(input);
      const price = Number(option.dataset.ticketPrice);
      const lineTotal = quantity * price;
      const line = cart.querySelector(`[data-cart-line="${option.dataset.ticketKey}"]`);

      subtotal += lineTotal;
      guests += quantity;
      line.hidden = quantity === 0;
      line.querySelector('[data-line-quantity]').textContent = `× ${quantity}`;
      line.querySelector('[data-line-total]').textContent = formatPrice(lineTotal);
    });

    const discount = subtotal * 0.5;
    guestCount.textContent = String(guests);
    subtotalOutput.textContent = formatPrice(subtotal);
    discountOutput.textContent = `−${formatPrice(discount)}`;
    totalOutput.textContent = formatPrice(subtotal - discount);
  };

  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  visitDate.min = today;

  ticketOptions.forEach((option) => {
    const input = option.querySelector('[data-ticket-quantity]');

    input.addEventListener('input', updateCart);
    input.addEventListener('change', () => {
      input.value = String(readQuantity(input));
      updateCart();
    });

    option.querySelectorAll('[data-quantity-step]').forEach((button) => {
      button.addEventListener('click', () => {
        const step = Number(button.dataset.quantityStep);
        input.value = String(Math.max(0, Math.min(Number(input.max), readQuantity(input) + step)));
        updateCart();
      });
    });
  });

  checkoutLink.addEventListener('click', (event) => {
    const guests = ticketOptions.reduce((count, option) => {
      return count + readQuantity(option.querySelector('[data-ticket-quantity]'));
    }, 0);

    status.classList.remove('is-error');

    if (!visitDate.value) {
      event.preventDefault();
      status.textContent = 'Choose a visit date to continue.';
      status.classList.add('is-error');
      visitDate.focus();
      return;
    }

    if (guests === 0) {
      event.preventDefault();
      status.textContent = 'Add at least one ticket to your cart.';
      status.classList.add('is-error');
      ticketOptions[0].querySelector('[data-ticket-quantity]').focus();
      return;
    }

    status.textContent = `Your estimate is ${totalOutput.textContent}. Re-enter your date and ticket quantities on the official checkout to confirm availability and the offer.`;
  });

  updateCart();
})();

(function () {
  'use strict';

  /**
   * Envia um evento e seus parâmetros para o dataLayer.
   */
  function pushDataLayerEvent(eventName, parameters) {
    window.dataLayer = window.dataLayer || [];

    var eventData = {
      event: eventName
    };

    Object.keys(parameters).forEach(function (parameterName) {
      eventData[parameterName] = parameters[parameterName];
    });

    window.dataLayer.push(eventData);

    console.log('[DP6 dataLayer]', eventData);
  }

  /**
   * Retorna a URL completa da página atual.
   */
  function getPageLocation() {
    return window.location.href;
  }

  /**
   * Configura os eventos globais do menu.
   */
  function initializeMenuTracking() {
    var contactLink = document.querySelector(
      '.menu-lista-contato'
    );

    if (contactLink) {
      contactLink.addEventListener('click', function () {
        pushDataLayerEvent('click', {
          page_location: getPageLocation(),
          element_name: 'entre_em_contato',
          element_group: 'menu'
        });
      });
    }

    var downloadLink = document.querySelector(
      '.menu-lista-download'
    );

    if (downloadLink) {
      downloadLink.addEventListener('click', function () {
        pushDataLayerEvent('file_download', {
          page_location: getPageLocation(),
          element_name: 'download_pdf',
          element_group: 'menu'
        });
      });
    }
  }

  /**
   * Configura os eventos dos cards da página analise.html.
   */
  function initializeAnalysisTracking() {
    var cardsContainer = document.querySelector(
      '.cards-montadoras'
    );

    if (!cardsContainer) {
      return;
    }

    cardsContainer.addEventListener(
      'click',
      function (event) {
        if (!(event.target instanceof Element)) {
          return;
        }

        var card = event.target.closest(
          '.card-montadoras'
        );

        if (!card || !cardsContainer.contains(card)) {
          return;
        }

        var elementName = card.getAttribute('data-id');

        if (!elementName) {
          return;
        }

        pushDataLayerEvent('click', {
          page_location: getPageLocation(),
          element_name: elementName.toLowerCase(),
          element_group: 'ver_mais'
        });
      }
    );
  }

  /**
   * Retorna os parâmetros comuns do formulário.
   */
  function getFormParameters(form) {
    var actionAttribute = form.getAttribute('action');

    var formDestination = actionAttribute
      ? new URL(
          actionAttribute,
          window.location.href
        ).href
      : window.location.href;

    return {
      page_location: getPageLocation(),
      form_id: form.id || '',
      form_name: form.getAttribute('name') || '',
      form_destination: formDestination
    };
  }

  /**
   * Configura os eventos do formulário.
   */
  function initializeFormTracking() {
    var form = document.querySelector('form.contato');

    if (!form) {
      return;
    }

    var formStarted = false;

    /**
     * Envia form_start apenas na primeira interação.
     */
    form.addEventListener('input', function () {
      if (formStarted) {
        return;
      }

      formStarted = true;

      pushDataLayerEvent(
        'form_start',
        getFormParameters(form)
      );
    });

    /**
     * Envia form_submit quando o formulário é enviado.
     */
    form.addEventListener(
      'submit',
      function (event) {
        var submitButton =
          event.submitter ||
          form.querySelector(
            'button[type="submit"], input[type="submit"]'
          );

        var submitText = '';

        if (submitButton) {
          submitText = (
            submitButton.textContent ||
            submitButton.value ||
            ''
          ).trim();
        }

        var parameters = getFormParameters(form);

        parameters.form_submit_text = submitText;

        pushDataLayerEvent(
          'form_submit',
          parameters
        );
      }
    );

    /**
     * Controla o estado do popup de sucesso.
     */
    var successPopupVisible = false;

    /**
     * Observa quando o popup de sucesso fica visível.
     */
    var observer = new MutationObserver(function () {
      var lightboxIsOpen =
        document.body.classList.contains(
          'lightbox-open'
        );

      var lightboxTitle = document.querySelector(
        '.lightbox-title'
      );

      var titleText = lightboxTitle
        ? lightboxTitle.textContent.trim()
        : '';

      var isSuccessPopup =
        lightboxIsOpen &&
        titleText === 'Contato enviado';

      if (
        isSuccessPopup &&
        !successPopupVisible
      ) {
        var parameters =
          getFormParameters(form);

        pushDataLayerEvent(
          'view_form_success',
          {
            page_location:
              parameters.page_location,
            form_id:
              parameters.form_id,
            form_name:
              parameters.form_name
          }
        );
      }

      successPopupVisible = isSuccessPopup;
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  /**
   * Inicializa todo o monitoramento.
   */
  function initializeTracking() {
    initializeMenuTracking();
    initializeAnalysisTracking();
    initializeFormTracking();
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initializeTracking,
      { once: true }
    );
  } else {
    initializeTracking();
  }
})();
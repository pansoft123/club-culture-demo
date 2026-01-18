import React from "react";
import { injectIntl, IntlProvider } from "react-intl";
import PropTypes from "prop-types";
import EN_MESSAGES from "./en.json";
import { getMessages } from "./intlUtility";

export function withIntl(WrappedComponent) {
  let InjectedComponent;

  class WithIntl extends React.Component {
    constructor(props) {
      super(props);
      InjectedComponent = injectIntl(WrappedComponent);
    }

    render() {
      const {
        userInfo: { locale },
      } = this.props;

      const localeMessages = getMessages(locale);

      return (
        <IntlProvider
          locale={locale}
          defaultLocale="en"
          defaultMessages={EN_MESSAGES.messages}
          messages={localeMessages}
        >
          <InjectedComponent {...this.props} />
        </IntlProvider>
      );
    }
  }

  WithIntl.propTypes = {
    userInfo: PropTypes.object,
  };

  WithIntl.displayName = `WithIntl(${WrappedComponent.displayName})`;
  return WithIntl;
}

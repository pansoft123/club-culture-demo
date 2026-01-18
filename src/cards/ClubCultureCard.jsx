import { withStyles } from "@ellucian/react-design-system/core/styles";
import { spacing40 } from "@ellucian/react-design-system/core/styles/tokens";
import { useData, useCardInfo } from "@ellucian/experience-extension-utils";
import PropTypes from "prop-types";
import React from "react";
import useStudentClubs from "../hooks/useStudentClubs";
import { Button } from "@ellucian/react-design-system/core";

const styles = () => ({
  card: {
    marginRight: spacing40,
    marginBottom: 0,
    marginLeft: spacing40,
    display: "flex",
    justifyContent: "center",
    marginTop: 0,
    paddingTop: spacing40,
  },
});

const ClubCultureCard = (props) => {
  const { classes } = props;
  const { authenticatedEthosFetch } = useData();
  const { cardId } = useCardInfo();
  const { events, eventError, eventLoading } = useStudentClubs(authenticatedEthosFetch, cardId);

  console.log("events", events);
  console.log("eventError", eventError);
  console.log("eventLoading", eventLoading);

  return (
    <div className={classes.card}>
      <Button>GO TO PAGE VIEW</Button>
    </div>
  );
};

ClubCultureCard.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(ClubCultureCard);

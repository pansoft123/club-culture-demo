import { withStyles } from "@ellucian/react-design-system/core/styles";
import { spacing20 } from "@ellucian/react-design-system/core/styles/tokens";
import {
  Button,
  Drawer,
  ExpansionPanel,
  ExpansionPanelSummary,
  ExpansionPanelDetails,
  Typography,
  CircularProgress,
  Snackbar,
  ToggleButton,
  ToggleButtonGroup,
} from "@ellucian/react-design-system/core";
import { useData, useCardInfo, usePageControl } from "@ellucian/experience-extension-utils";
import PropTypes from "prop-types";
import React, { useEffect, useMemo, useState } from "react";
import useStudentClubs from "../hooks/useStudentClubs";
import useRegisterClubs from "../hooks/useRegisterClubs";
import useStudentEvents from "../hooks/useStudentEvents";
import useRegisterEvents from "../hooks/useRegisterEvents";
import useUnregisterEvents from "../hooks/useUnregisterEvents";

const styles = () => ({
  card: {
    margin: `0 ${spacing20}`,
  },
  content: {
    width: 480,
    padding: spacing20,
  },
  margin: {
    margin: spacing20,
  },
  toggleRow: {
    margin: spacing20,
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
});

const HomePage = (props) => {
  const { classes } = props;
  const { setPageTitle } = usePageControl();
  setPageTitle("Cross cultural card");

  const [state, setState] = useState({
    right: false,
    left: false,
  });
  const [view, setView] = useState("events");
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });

  const { authenticatedEthosFetch } = useData();
  const { cardId } = useCardInfo();

  const backHref = useMemo(() => {
    const segments = window.location.pathname.split("/").filter(Boolean);
    if (segments.length > 0) {
      return `${window.location.origin}/${segments[0]}/`;
    }
    return window.location.origin;
  }, []);

  const { loadingStudentEvents, errorStudentEvents, studentEvents, refetchStudentEvents } =
    useStudentEvents(authenticatedEthosFetch, cardId);

  const { loadingStudentClubs, errorStudentClubs, studentClubs } = useStudentClubs(
    authenticatedEthosFetch,
    cardId,
  );

  const { registerClubs, loadingRegisterClubs, errorRegisterClubs, registerResult } =
    useRegisterClubs(authenticatedEthosFetch, cardId);

  const {
    registerEvents,
    loadingRegisterEvents,
    errorRegisterEvents,
    registerResult: registerEventsResult,
  } = useRegisterEvents(authenticatedEthosFetch, cardId);

  const { unregisterEvents, loadingUnregisterEvents, errorUnregisterEvents, unregisterResult } =
    useUnregisterEvents(authenticatedEthosFetch, cardId);

  const isEventsBusy = loadingStudentEvents || loadingRegisterEvents || loadingUnregisterEvents;
  const isClubsBusy = loadingStudentClubs || loadingRegisterClubs;

  const toggleDrawer = (anchor, open) => (event) => {
    if (event.type === "keydown" && (event.key === "Tab" || event.key === "Shift")) {
      return;
    }

    setState({ ...state, [anchor]: open });
  };

  const sortByDateDesc = (a, b) => {
    const dateA = a.activityDate ? new Date(a.activityDate).getTime() : 0;
    const dateB = b.activityDate ? new Date(b.activityDate).getTime() : 0;
    return dateB - dateA;
  };

  const formatActivityDate = (value) => {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toISOString().slice(0, 10);
  };

  const registeredClubs = (studentClubs?.registeredClubs ?? [])
    .map((item) => ({
      activityCode: item.actcCode ?? "",
      activityDesc: item.stvactcDesc ?? "",
      activityDate: item.activityDate ?? "",
    }))
    .sort(sortByDateDesc);

  const clubsToRegister = (studentClubs?.clubsToRegister ?? [])
    .map((item) => ({
      activityCode: item.code ?? "",
      activityDesc: item.desc ?? "",
      activityDate: item.activityDate ?? "",
      termCode: item.termCode ?? "",
    }))
    .sort(sortByDateDesc);

  const hasNoClubsToRegister = clubsToRegister.length === 0;
  const hasNoRegisteredClubs = registeredClubs.length === 0;

  const registeredEvents = (studentEvents?.studentEvents ?? []).map((item) => ({
    eventReferenceNumber: item.eventReferenceNumber ?? "",
    id: item.id ?? "",
    functionCode: item.function ?? "",
    functionValue: item.function ?? "",
    functionDescription: item.functionDescription ?? "",
    response: item.response ?? "",
    menu: item.menuDescription ?? item.menu ?? "",
    addressTypeDescription: item.addressTypeDescription ?? "",
    adminComment: item.adminComment ?? "",
  }));

  const availableEvents = (studentEvents?.eventList ?? []).map((item) => ({
    eventReferenceNumber: item.eventReferenceNumber ?? "",
    functionCode: item.function ?? "",
    functionValue: item.function ?? "",
    functionDescription: item.functionDescription ?? "",
    functionStatusDescription: item.functionStatusDescription ?? "",
    meetingStartOn: item.meetingStartOn ?? "",
    meetingRoomDescription: item.meetingRoomDescription ?? "",
  }));

  const hasNoRegisteredEvents = registeredEvents.length === 0;
  const hasNoAvailableEvents = availableEvents.length === 0;

  useEffect(() => {
    if (registerResult) {
      setSnackbar({ open: true, message: "User registered successfully" });
    }
  }, [registerResult]);

  useEffect(() => {
    if (errorRegisterClubs) {
      setSnackbar({ open: true, message: errorRegisterClubs });
    }
  }, [errorRegisterClubs]);

  useEffect(() => {
    if (registerEventsResult) {
      setSnackbar({ open: true, message: "Event registration successful" });
    }
  }, [registerEventsResult]);

  useEffect(() => {
    if (errorRegisterEvents) {
      setSnackbar({ open: true, message: errorRegisterEvents });
    }
  }, [errorRegisterEvents]);

  useEffect(() => {
    if (unregisterResult) {
      setSnackbar({ open: true, message: "Event unregistered successfully" });
    }
  }, [unregisterResult]);

  useEffect(() => {
    if (errorUnregisterEvents) {
      setSnackbar({ open: true, message: errorUnregisterEvents });
    }
  }, [errorUnregisterEvents]);

  useEffect(() => {
    if (registerEventsResult || unregisterResult) {
      refetchStudentEvents?.();
    }
  }, [registerEventsResult, unregisterResult, refetchStudentEvents]);

  const handleRegisterClub = (activity) => {
    const bannerId = studentClubs?.bannerId;
    const activityCode = activity?.activityCode;

    if (!bannerId || !activityCode) {
      setSnackbar({ open: true, message: "Unable to register: missing bannerId or activity code" });
      return;
    }

    registerClubs({
      id: bannerId,
      actcCode: activityCode,
      termCode: activity.termCode,
    });
  };

  const handleUnregisterClub = (club) => {
    const name = club?.activityDesc || club?.activityCode || "Club";
    setSnackbar({ open: true, message: `${name}: unregister not implemented yet` });
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleRegisterEvent = (event) => {
    const bannerId = studentEvents?.bannerId;
    const eventReferenceNumber = event?.eventReferenceNumber;
    const func = event?.functionValue;

    if (!bannerId || !eventReferenceNumber || !func) {
      setSnackbar({
        open: true,
        message: "Unable to register: missing bannerId, event reference, or function",
      });
      return;
    }

    registerEvents({
      eventReferenceNumber,
      function: func,
      registrantId: bannerId,
    });
  };

  const handleUnregisterEvent = (event) => {
    const id = event?.id;
    if (!id) {
      setSnackbar({ open: true, message: "Unable to unregister: missing event id" });
      return;
    }

    unregisterEvents({ id });
  };

  const handleToggle = (_event, next) => {
    if (!next) return;
    setView(next);
    setState({ right: false, left: false });
  };

  const handleBack = () => {
    window.location.assign(backHref);
  };

  console.log("studentClubs", studentClubs);
  console.log("studentEvents", studentEvents);

  return (
    <div className={classes.card}>
      <div className={classes.toggleRow}>
        <Button onClick={handleBack}>Back</Button>
        <ToggleButtonGroup value={view} exclusive onChange={handleToggle} aria-label="View">
          <ToggleButton value="events" aria-label="Events">
            Events
          </ToggleButton>
          <ToggleButton value="clubs" aria-label="Clubs">
            Clubs
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      {view === "events" && (
        <div>
          <Button
            onClick={toggleDrawer("left", true)}
            aria-expanded={state.left}
            aria-haspopup="true"
            aria-controls="left-drawer"
            className={classes.margin}
          >
            Explore Events
          </Button>

          <div style={{ marginTop: 16 }}>
            <Typography variant="h5">Registered Events</Typography>
            {isEventsBusy && (
              <Typography style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CircularProgress size={16} aria-valuetext="Loading events" />
                Loading events
              </Typography>
            )}
            {!isEventsBusy && errorStudentEvents && (
              <Typography color="error">{errorStudentEvents}</Typography>
            )}
            {!isEventsBusy && !errorStudentEvents && hasNoRegisteredEvents && (
              <Typography>No registered events yet.</Typography>
            )}
            {!isEventsBusy &&
              registeredEvents.map((event) => (
                <ExpansionPanel
                  key={`registered-event-${event.eventReferenceNumber || event.functionCode}`}
                >
                  <ExpansionPanelSummary aria-controls="event-reg-content" id="event-reg-header">
                    <Typography>{event.functionDescription || "Unnamed event"}</Typography>
                  </ExpansionPanelSummary>
                  <ExpansionPanelDetails>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <Typography>Reference: {event.eventReferenceNumber || "N/A"}</Typography>
                      {event.functionCode && (
                        <Typography>Function: {event.functionCode}</Typography>
                      )}
                      {event.menu && <Typography>Menu: {event.menu}</Typography>}
                      {event.response && <Typography>Response: {event.response}</Typography>}
                      {event.addressTypeDescription && (
                        <Typography>Address: {event.addressTypeDescription}</Typography>
                      )}
                      {event.adminComment && <Typography>Comment: {event.adminComment}</Typography>}
                      <div>
                        <Button
                          onClick={() => handleUnregisterEvent(event)}
                          disabled={isEventsBusy}
                        >
                          {loadingUnregisterEvents ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                              <CircularProgress size={16} aria-valuetext="Unregistering" />
                              Unregistering
                            </span>
                          ) : (
                            "Unregister"
                          )}
                        </Button>
                      </div>
                    </div>
                  </ExpansionPanelDetails>
                </ExpansionPanel>
              ))}
          </div>

          <Drawer
            id="left-drawer"
            anchor="left"
            open={state.left}
            onClose={toggleDrawer("left", false)}
          >
            <div
              className={classes.content}
              role="presentation"
              onKeyDown={toggleDrawer("left", false)}
            >
              <Typography variant="h4">Available Events</Typography>
              {isEventsBusy && (
                <Typography>
                  <CircularProgress aria-valuetext="Loading events" />
                </Typography>
              )}
              {!isEventsBusy && errorStudentEvents && (
                <Typography color="error">{errorStudentEvents}</Typography>
              )}
              {!isEventsBusy && !errorStudentEvents && hasNoAvailableEvents && (
                <Typography>No events available right now.</Typography>
              )}
              {!isEventsBusy && !errorStudentEvents && !hasNoAvailableEvents && (
                <>
                  {availableEvents.map((event) => (
                    <ExpansionPanel
                      key={`available-event-${event.eventReferenceNumber || event.functionCode}`}
                    >
                      <ExpansionPanelSummary
                        aria-controls="event-avail-content"
                        id="event-avail-header"
                      >
                        <Typography>{event.functionDescription || "Unnamed event"}</Typography>
                      </ExpansionPanelSummary>
                      <ExpansionPanelDetails>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          <Typography>Reference: {event.eventReferenceNumber || "N/A"}</Typography>
                          {event.functionCode && (
                            <Typography>Function: {event.functionCode}</Typography>
                          )}
                          {event.functionStatusDescription && (
                            <Typography>Status: {event.functionStatusDescription}</Typography>
                          )}
                          {event.meetingStartOn && (
                            <Typography>Start: {event.meetingStartOn}</Typography>
                          )}
                          {event.meetingRoomDescription && (
                            <Typography>Room: {event.meetingRoomDescription}</Typography>
                          )}
                          <Button
                            onClick={() => handleRegisterEvent(event)}
                            disabled={isEventsBusy}
                          >
                            {loadingRegisterEvents ? (
                              <span
                                style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
                              >
                                <CircularProgress size={16} aria-valuetext="Registering" />
                                Registering
                              </span>
                            ) : (
                              "Register"
                            )}
                          </Button>
                        </div>
                      </ExpansionPanelDetails>
                    </ExpansionPanel>
                  ))}
                </>
              )}
            </div>
          </Drawer>
        </div>
      )}

      {view === "clubs" && (
        <div>
          <Button
            onClick={toggleDrawer("right", true)}
            aria-expanded={state.right}
            aria-haspopup="true"
            aria-controls="right-drawer"
            className={classes.margin}
          >
            Explore Clubs
          </Button>

          <div style={{ marginTop: 16 }}>
            <Typography variant="h5">Registered Clubs</Typography>
            {isClubsBusy && (
              <Typography style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CircularProgress size={16} aria-valuetext="Loading clubs" />
                Loading clubs
              </Typography>
            )}
            {!isClubsBusy && errorStudentClubs && (
              <Typography color="error">{errorStudentClubs}</Typography>
            )}
            {!isClubsBusy && !errorStudentClubs && hasNoRegisteredClubs && (
              <Typography>No registered clubs yet.</Typography>
            )}
            {!isClubsBusy &&
              registeredClubs.map((club) => (
                <ExpansionPanel key={`registered-${club.activityCode || club.activityDesc}`}>
                  <ExpansionPanelSummary aria-controls="reg-content" id="reg-header">
                    <Typography>{club.activityDesc || "Unnamed club"}</Typography>
                  </ExpansionPanelSummary>
                  <ExpansionPanelDetails>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <Typography>Activity code: {club.activityCode || "N/A"}</Typography>
                      {club.activityDate && (
                        <Typography>
                          Activity date: {formatActivityDate(club.activityDate)}
                        </Typography>
                      )}
                      <div>
                        <Button onClick={() => handleUnregisterClub(club)}>Unregister</Button>
                      </div>
                    </div>
                  </ExpansionPanelDetails>
                </ExpansionPanel>
              ))}
          </div>

          <Drawer
            id="right-drawer"
            anchor="right"
            open={state.right}
            onClose={toggleDrawer("right", false)}
          >
            <div
              className={classes.content}
              role="presentation"
              onKeyDown={toggleDrawer("right", false)}
            >
              <Typography variant="h4">Available Clubs</Typography>
              {isClubsBusy && (
                <Typography>
                  <CircularProgress aria-valuetext="Loading clubs and events" />
                </Typography>
              )}
              {!isClubsBusy && errorStudentClubs && (
                <Typography color="error">{errorStudentClubs}</Typography>
              )}
              {!isClubsBusy && !errorStudentClubs && hasNoClubsToRegister && (
                <Typography>No clubs available right now.</Typography>
              )}
              {!isClubsBusy && !errorStudentClubs && (
                <>
                  {clubsToRegister.length > 0 && (
                    <div>
                      {clubsToRegister.map((activity) => (
                        <ExpansionPanel
                          key={`available-${activity.activityCode || activity.activityDesc}`}
                        >
                          <ExpansionPanelSummary aria-controls="avail-content" id="avail-header">
                            <Typography>{activity.activityDesc || "Unnamed activity"}</Typography>
                          </ExpansionPanelSummary>
                          <ExpansionPanelDetails>
                            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                              <Typography>
                                Activity code: {activity.activityCode || "N/A"}
                              </Typography>
                              {activity.activityDate && (
                                <Typography>
                                  Activity date: {formatActivityDate(activity.activityDate)}
                                </Typography>
                              )}
                              <Button
                                onClick={() => handleRegisterClub(activity)}
                                disabled={loadingRegisterClubs}
                              >
                                {loadingRegisterClubs ? (
                                  <span
                                    style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
                                  >
                                    <CircularProgress size={16} aria-valuetext="Registering" />
                                    Registering
                                  </span>
                                ) : (
                                  "Register"
                                )}
                              </Button>
                            </div>
                          </ExpansionPanelDetails>
                        </ExpansionPanel>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </Drawer>
        </div>
      )}

      <Snackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        variant="info"
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        message={<span>{snackbar.message}</span>}
        autoHideDuration={4000}
      />
    </div>
  );
};

HomePage.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(HomePage);

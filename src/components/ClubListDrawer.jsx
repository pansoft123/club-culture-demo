import React from "react";
import { makeStyles, Drawer, Button } from "@ellucian/react-design-system/core";
import { spacing40 } from "@ellucian/react-design-system/core/styles/tokens";

const useStyles = makeStyles({
  margin: {
    marginRight: spacing40,
  },
  content: {
    width: 280,
    padding: spacing40,
  },
});

export default function ClubListDrawer() {
  const classes = useStyles();
  const [open, setOpen] = React.useState(false);

  const toggleDrawer = (openValue) => (event) => {
    if (event && event.type === "keydown" && (event.key === "Tab" || event.key === "Shift")) {
      return;
    }
    setOpen(openValue);
  };

  return (
    <div>
      <Button
        onClick={toggleDrawer(true)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="right-drawer"
        className={classes.margin}
      >
        Explore Clubs
      </Button>

      <Drawer id="right-drawer" anchor="right" open={open} onClose={toggleDrawer(false)}>
        <div className={classes.content} role="presentation" onKeyDown={toggleDrawer(false)}>
          This is drawer component
        </div>
      </Drawer>
    </div>
  );
}

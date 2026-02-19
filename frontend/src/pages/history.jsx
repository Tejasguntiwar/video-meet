import React, { use, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { AuthContext } from "../contexts/AuthContext";
import IconButton from "@mui/material/IconButton";
import HomeIcon from "@mui/icons-material/Home";

export default function History() {
  const { getHistoryOfUser } = React.useContext(AuthContext);
  const [meetings, setMeetings] = React.useState([]);
  const routeTo = useNavigate();
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getHistoryOfUser();
        setMeetings(data);
      } catch (e) {
        console.log(e);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div>
      <IconButton
        onClick={() => {
          routeTo("/home");
        }}
      >
        <HomeIcon />
      </IconButton>
      { meetings.length > 0 ? meetings.map((e, i) => {
        return (
          <>
            <Card key={i} variant="outlined">
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{ color: "text.secondary", fontSize: 14 }}
                >
                  Meeting Code: {e.meetingCode}
                </Typography>
                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  Date: {e.date}
                </Typography>
              </CardContent>
            </Card>
          </>
        );
      }) : <p>No meeting history available</p>}
    </div>
  );
}

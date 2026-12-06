import { Container, CssBaseline, Typography } from "@mui/material"
import Header from "./components/Header.jsx"
import Footer from "./components/Footer.jsx"


export default function App(){
    return(
        <>
            <CssBaseline />
            <Header />

            <Container maxWidth="md" sx={{py: 4}}>
                <Typography>
                    Choose a city to find a good time to be outside.
                </Typography>
            </Container>

            <Footer />
        </>
    )
}

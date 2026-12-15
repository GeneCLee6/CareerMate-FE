import { MessageKey, useT } from "../../../i18n/i18n";
import styled from "styled-components";
import { Section, SectionContainer } from "../../../components/Section";
import { landingColors, landingLayout } from "../../../styles/tokens";
import mockInterviewImg from "../../../assets/card-mock-interview.png";
import resumeAnalyzerImg from "../../../assets/card-resume-analyzer.png";
import careerCoachImg from "../../../assets/card-career-coach.png";
import projectReviewerImg from "../../../assets/card-project-reviewer.png";

interface FeatureCardItem {
    img: string;
    title: MessageKey;
    description: MessageKey;
}

const FEATURE_CARDS: FeatureCardItem[] = [
    {
        img: mockInterviewImg,
        title: "features.interview.title",
        description: "features.interview.text",
    },
    {
        img: resumeAnalyzerImg,
        title: "features.resume.title",
        description: "features.resume.text",
    },
    {
        img: careerCoachImg,
        title: "features.coach.title",
        description: "features.coach.text",
    },
    {
        img: projectReviewerImg,
        title: "features.projects.title",
        description: "features.projects.text",
    },
];

const ShowcaseContainer = styled(SectionContainer)`
    max-width: ${landingLayout.contentMaxWidthNarrow};
`;

const Title = styled.h2`
    font-size: 36px;
    font-weight: 700;
    color: ${landingColors.heading};
    text-align: center;
    margin: 0 0 60px 0;
`;

const Grid = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;

    @media (max-width: ${landingLayout.mobile}) {
        grid-template-columns: 1fr;
    }
`;

const Card = styled.div`
    background-color: ${landingColors.surfaceCard};
    border-radius: 20px;
    overflow: hidden;
    padding: 32px 32px 28px;
    display: flex;
    flex-direction: column;
`;

const CardImage = styled.img`
    width: 100%;
    height: auto;
    border-radius: 12px;
    display: block;
    margin-bottom: 24px;
`;

const CardTitle = styled.h3`
    font-size: 18px;
    font-weight: 700;
    color: ${landingColors.heading};
    margin: 0 0 8px 0;
`;

const CardDescription = styled.p`
    font-size: 14px;
    color: ${landingColors.muted};
    margin: 0;
    line-height: 1.6;
`;

const FeaturesShowcase = () => {
    const t = useT();
    return (
        <Section id="features">
            <ShowcaseContainer>
                <Title>{t("features.title")}</Title>
                <Grid>
                    {FEATURE_CARDS.map((card) => (
                        <Card key={card.title}>
                            <CardImage src={card.img} alt={t(card.title)} />
                            <CardTitle>{t(card.title)}</CardTitle>
                            <CardDescription>
                                {t(card.description)}
                            </CardDescription>
                        </Card>
                    ))}
                </Grid>
            </ShowcaseContainer>
        </Section>
    );
};

export default FeaturesShowcase;

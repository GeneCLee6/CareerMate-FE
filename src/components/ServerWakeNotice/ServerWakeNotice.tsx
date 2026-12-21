import { useEffect, useSyncExternalStore } from "react";
import styled, { keyframes } from "styled-components";
import {
    isWaitingForServer,
    subscribeToWaiting,
    warmUpServer,
} from "../../api/wake";
import { useT } from "../../i18n/i18n";
import { colors, fontFamily } from "../../styles/tokens";

const spin = keyframes`
    to { transform: rotate(360deg); }
`;

const Notice = styled.div`
    position: fixed;
    top: 96px;
    left: 50%;
    z-index: 2000;
    display: flex;
    align-items: center;
    gap: 12px;
    width: max-content;
    max-width: calc(100vw - 32px);
    box-sizing: border-box;
    padding: 14px 24px;
    font-family: ${fontFamily};
    font-size: 14px;
    line-height: 1.5;
    color: #fff;
    background-color: ${colors.toast};
    border-radius: 24px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    transform: translateX(-50%);
`;

const Spinner = styled.span`
    flex: none;
    width: 16px;
    height: 16px;
    box-sizing: border-box;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: ${spin} 0.9s linear infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

/**
 * Says so when a request is being held for a sleeping server. It also starts
 * the server as soon as any page opens, so that it is often up before the
 * visitor needs it.
 */
const ServerWakeNotice = () => {
    const t = useT();
    const waiting = useSyncExternalStore(subscribeToWaiting, isWaitingForServer);

    useEffect(warmUpServer, []);

    if (!waiting) return null;
    return (
        <Notice role="status">
            <Spinner aria-hidden="true" />
            {t("api.waking")}
        </Notice>
    );
};

export default ServerWakeNotice;

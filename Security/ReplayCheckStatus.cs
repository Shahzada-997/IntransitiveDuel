namespace IntransitiveGame.Security;

public enum ReplayCheckStatus
{
    Accepted = 0,
    AlreadySpent = 1,
    ExpiredOrEvicted = 2
}

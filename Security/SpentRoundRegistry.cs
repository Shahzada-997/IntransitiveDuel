using System;
using System.Collections.Generic;

namespace IntransitiveGame.Security;

public sealed class SpentRoundRegistry
{
    public const int DefaultCapacity = 16384;

    private readonly object synchronizationLock = new object();

    private readonly HashSet<Guid> spentIdentifiers = new HashSet<Guid>();

    private readonly Queue<(Guid RoundIdentifier, long RetentionUnixMilliseconds, long ExpirationUnixMilliseconds)> retentionQueue = new Queue<(Guid, long, long)>();

    private readonly int maximumCapacity;

    private readonly long retentionWindowMilliseconds;

    private long evictionFloorUnixMilliseconds;

    public SpentRoundRegistry()
        : this(DefaultCapacity)
    {
    }

    public SpentRoundRegistry(int maximumCapacity)
    {
        if (maximumCapacity <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(maximumCapacity), "Capacity must be positive.");
        }
        this.maximumCapacity = maximumCapacity;
        this.retentionWindowMilliseconds = (long)RoundTokenSealer.DefaultRoundLifetime.TotalMilliseconds;
    }

    public ReplayCheckStatus TryConsumeRound(Guid roundIdentifier, DateTimeOffset expiresAtUtc, DateTimeOffset currentUtc)
    {
        long currentMilliseconds = currentUtc.ToUnixTimeMilliseconds();
        long expirationMilliseconds = expiresAtUtc.ToUnixTimeMilliseconds();
        lock (this.synchronizationLock)
        {
            EvictExpiredEntries(currentMilliseconds);
            if (expirationMilliseconds <= currentMilliseconds || expirationMilliseconds <= this.evictionFloorUnixMilliseconds)
            {
                return ReplayCheckStatus.ExpiredOrEvicted;
            }
            if (this.spentIdentifiers.Contains(roundIdentifier))
            {
                return ReplayCheckStatus.AlreadySpent;
            }
            if (this.spentIdentifiers.Count >= this.maximumCapacity)
            {
                EvictOldestEntry();
            }
            long retentionMilliseconds = currentMilliseconds + this.retentionWindowMilliseconds;
            this.spentIdentifiers.Add(roundIdentifier);
            this.retentionQueue.Enqueue((roundIdentifier, retentionMilliseconds, expirationMilliseconds));
            return ReplayCheckStatus.Accepted;
        }
    }

    public int GetTrackedCount()
    {
        lock (this.synchronizationLock)
        {
            return this.spentIdentifiers.Count;
        }
    }

    public int GetMaximumCapacity()
    {
        return this.maximumCapacity;
    }

    private void EvictExpiredEntries(long currentMilliseconds)
    {
        while (this.retentionQueue.Count > 0 && this.retentionQueue.Peek().RetentionUnixMilliseconds <= currentMilliseconds)
        {
            (Guid RoundIdentifier, long RetentionUnixMilliseconds, long ExpirationUnixMilliseconds) expiredEntry = this.retentionQueue.Dequeue();
            this.spentIdentifiers.Remove(expiredEntry.RoundIdentifier);
        }
    }

    private void EvictOldestEntry()
    {
        if (this.retentionQueue.Count == 0)
        {
            return;
        }
        (Guid RoundIdentifier, long RetentionUnixMilliseconds, long ExpirationUnixMilliseconds) oldestEntry = this.retentionQueue.Dequeue();
        this.spentIdentifiers.Remove(oldestEntry.RoundIdentifier);
        if (oldestEntry.ExpirationUnixMilliseconds > this.evictionFloorUnixMilliseconds)
        {
            this.evictionFloorUnixMilliseconds = oldestEntry.ExpirationUnixMilliseconds;
        }
    }
}

using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using digital_lc.Data;
using digital_lc.Data.Repository;
using digital_lc.Helpers;
using Microsoft.EntityFrameworkCore;


public class Repository<T>(AppDbContext context) : IRepository<T> where T : class
{
    #region Fields
    private readonly AppDbContext _context = context;
    private DbSet<T> _entities = null!;
    #endregion

    /// <summary>
    /// Retrieves filtered data asynchronously based on the provided query parameters.
    /// </summary>
    /// <typeparam name="T">The type of the entity.</typeparam>
    /// <param name="source">The source queryable.</param>
    /// <param name="parameters">The query parameters.</param>
    /// <returns>A paged result containing the filtered data.</returns>
    public async Task<PagedResult<T>> GetFilteredDataAsync<T>(IQueryable<T> source, QueryParameters parameters)
    {
        var filterBy = source.ApplyFilters(parameters.Filters);

        var totalItems = await filterBy.CountAsync();

        var filteredQuery = filterBy.ApplyQueryParameters(parameters);

        var items = await filteredQuery.ToListAsync();

        return new PagedResult<T>
        {
            Items = items,
            TotalCount = totalItems,
            PageNumber = parameters.PageNumber,
            PageSize = parameters.PageSize
        };
    }
    public virtual async Task<List<T>> AddRangeAsync(List<T> entities)
    {
        if (entities == null || !entities.Any())
            throw new ArgumentException("Entities list cannot be null or empty", nameof(entities));

        await this.Entities.AddRangeAsync(entities);
        await _context.SaveChangesAsync();

        return entities;
    }


    #region OrFilters

    /// <summary>
    ///   Retrieves filtered data  based on the provided query parameters.
    public IQueryable<T> ApplayOrFilter<T>(IQueryable<T> socrce, AdvanceQueryParameters advanceQuery)
    {
        var filteredQuery = socrce.ApplyOrFilters(advanceQuery.OrFilters);

        return filteredQuery;
    }

    #endregion

    #region BetweenFilters
    /// <summary>
    /// Retrieves filtered data asynchronously based on the provided query parameters.
    /// </summary>
    public IQueryable<T> ApplayRangeFilter<T>(IQueryable<T> socrce, AdvanceQueryParameters advanceQuery)
    {
        var filteredQuery = socrce.ApplyRangeFilters(advanceQuery.Betweens);

        return filteredQuery;
    }

    #endregion

    #region Methods

    /// <summary>
    /// Gets the entities set.
    /// </summary>
    protected virtual DbSet<T> Entities
    {
        get
        {
            if (_entities == null)
                _entities = _context.Set<T>();

            return _entities;
        }
    }

    /// <summary>
    /// Gets an entity by its identifier.
    /// </summary>
    /// <param name="id">The identifier.</param>
    /// <returns>The entity.</returns>
    public virtual T GetById(object id)
    {
        return this.Entities.Find(id)!;
    }

    /// <summary>
    /// Gets an entity by its identifier asynchronously.
    /// </summary>
    /// <param name="id">The identifier.</param>
    /// <returns>The entity.</returns>
    public async Task<T?> GetByIdAsync(object id)
    {
        return await this.Entities.FindAsync(id);
    }

    /// <summary>
    /// Inserts a new entity.
    /// </summary>
    /// <param name="entity">The entity to insert.</param>
    /// <returns>The inserted entity.</returns>
    public virtual T Insert(T entity)
    {
        this.Entities.Add(entity);
        this._context.SaveChanges();

        return entity;
    }

    /// <summary>
    /// Inserts a new entity asynchronously.
    /// </summary>
    /// <param name="entity">The entity to insert.</param>
    /// <returns>The inserted entity.</returns>
    public virtual async Task<T> InsertAsync(T entity)
    {
        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        await this.Entities.AddAsync(entity);
        await this._context.SaveChangesAsync();

        return entity;
    }

    /// <summary>
    /// Inserts multiple entities.
    /// </summary>
    /// <param name="entities">The entities to insert.</param>
    /// <returns>The inserted entities.</returns>
    public virtual IEnumerable<T> Insert(IEnumerable<T> entities)
    {
        return this.InsertAsync(entities).Result;
    }

    /// <summary>
    /// Inserts multiple entities asynchronously.
    /// </summary>
    /// <param name="entities">The entities to insert.</param>
    /// <returns>The inserted entities.</returns>
    public virtual async Task<IEnumerable<T>> InsertAsync(IEnumerable<T> entities)
    {
        if (entities == null)
            throw new ArgumentNullException(nameof(entities));

        try
        {
            var validationResults = new List<ValidationResult>();
            foreach (var entity in entities)
            {
                if (!Validator.TryValidateObject(entity, new ValidationContext(entity), validationResults))
                {
                    // Handle validation failure
                }
            }

            await this.Entities.AddRangeAsync(entities);
            await this._context.SaveChangesAsync();
            return entities;
        }
        catch (DbUpdateException ex)
        {
            throw ex;
        }
    }

    /// <summary>
    /// Updates an existing entity.
    /// </summary>
    /// <param name="entity">The entity to update.</param>
    /// <returns>The updated entity.</returns>
    public virtual T Update(T entity)
    {
        this.Entities.Update(entity);
        this._context.SaveChanges();

        return entity;
    }

    /// <summary>
    /// Updates an existing entity asynchronously.
    /// </summary>
    /// <param name="entity">The entity to update.</param>
    /// <returns>The updated entity.</returns>
    public virtual async Task<T> UpdateAsync(T entity)
    {
        this.Entities.Update(entity);
        await this._context.SaveChangesAsync();
        return entity;
    }

    /// <summary>
    /// Deletes an entity by its identifier.
    /// </summary>
    /// <param name="id">The identifier.</param>
    public virtual void Delete(object id)
    {
        var entity = GetById(id);

        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        this.Entities.Remove(entity);
        this._context.SaveChanges();
    }

    /// <summary>
    /// Deletes an entity by its identifier asynchronously.
    /// </summary>
    /// <param name="id">The identifier.</param>
    public virtual async Task DeleteAsync(object id)
    {
        var entity = await GetByIdAsync(id);

        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        this.Entities.Remove(entity);
        await this._context.SaveChangesAsync();
    }

    /// <summary>
    /// Deletes multiple entities.
    /// </summary>
    /// <param name="entities">The entities to delete.</param>
    public virtual void Delete(IEnumerable<T> entities)
    {
        if (entities == null)
            throw new ArgumentNullException(nameof(entities));

        this.Entities.RemoveRange(entities);
        this._context.SaveChanges();
    }

    /// <summary>
    /// Deletes multiple entities asynchronously.
    /// </summary>
    /// <param name="entities">The entities to delete.</param>
    public virtual async Task DeleteAsync(IEnumerable<T> entities)
    {
        if (entities == null)
            throw new ArgumentNullException(nameof(entities));

        this.Entities.RemoveRange(entities);
        await this._context.SaveChangesAsync();
    }

    /// <summary>
    /// Saves changes to the context.
    /// </summary>
    public virtual void Save()
    {
        this._context.SaveChanges();
    }

    /// <summary>
    /// Saves changes to the context asynchronously.
    /// </summary>
    public virtual async void SaveAsync()
    {
        await this._context.SaveChangesAsync();
    }

    #endregion

    #region Properties

    /// <summary>
    /// Gets a queryable table.
    /// </summary>
    public virtual IQueryable<T> Table
    {
        get
        {
            return this.Entities;
        }
    }

    /// <summary>
    /// Gets a queryable table with "no tracking" enabled (EF feature). Use it only for read-only operations.
    /// </summary>
    public virtual IQueryable<T> TableNoTracking
    {
        get
        {
            return this.Entities.AsNoTracking();
        }
    }

    #endregion
}

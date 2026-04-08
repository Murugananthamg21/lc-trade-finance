using digital_lc.Helpers;

namespace digital_lc.Data.Repository
{
    public interface IRepository<T> where T : class
    {

        Task<PagedResult<T>> GetFilteredDataAsync<T>(IQueryable<T> source, QueryParameters parameters);

        IQueryable<T> ApplayOrFilter<T>(IQueryable<T> socrce, AdvanceQueryParameters advanceQuery);

        IQueryable<T> ApplayRangeFilter<T>(IQueryable<T> socrce, AdvanceQueryParameters advanceQuery);

        T GetById(object id);
        Task<T> GetByIdAsync(object id);

        T Insert(T entity);
        Task<T> InsertAsync(T entity);


        Task<List<T>> AddRangeAsync(List<T> entities);
        IEnumerable<T> Insert(IEnumerable<T> entities);
        Task<IEnumerable<T>> InsertAsync(IEnumerable<T> entities);

        T Update(T entity);
        Task<T> UpdateAsync(T entity);

        void Delete(object id);
        Task DeleteAsync(object id);
        void Delete(IEnumerable<T> entities);
        Task DeleteAsync(IEnumerable<T> entities);

        void Save();
        void SaveAsync();

        IQueryable<T> Table { get; }

        IQueryable<T> TableNoTracking { get; }
    }

}

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class OxApiService {
  private createAxiosInstance(subdomain: string, token: string): AxiosInstance {
    return axios.create({
      baseURL: `https://${subdomain}.ox-sys.com`,
      headers: {
        Accept: 'application/json',
        Authorization: token.startsWith('Bearer ')
          ? token
          : `Bearer ${token}`,
      },
    });
  }

  async validateToken(subdomain: string, token: string): Promise<any> {
    try {
      const axiosInstance = this.createAxiosInstance(subdomain, token);
      const response = await axiosInstance.get('/profile');
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new HttpException(
          'Invalid token or subdomain',
          error.response.status || HttpStatus.BAD_REQUEST,
        );
      }
      throw new HttpException(
        'Failed to validate token',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getVariations(
    subdomain: string,
    token: string,
    page: number = 1,
    size: number = 10,
  ): Promise<any> {
    try {
      const axiosInstance = this.createAxiosInstance(subdomain, token);
      const response = await axiosInstance.get('/variations', {
        params: { page, size },
      });
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new HttpException(
          error.response.data || 'Failed to fetch variations',
          error.response.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new HttpException(
        'Failed to fetch variations',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
